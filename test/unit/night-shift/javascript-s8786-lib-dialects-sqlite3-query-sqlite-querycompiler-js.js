'use strict';

const { expect } = require('chai');
const knex = require('../../../knex');

describe('sqlite3 columnInfo maxLength regex', () => {
  it('does not backtrack super-linearly on long type strings', () => {
    const db = knex({
      client: 'sqlite3',
      useNullAsDefault: true,
    });
    const query = db('t').columnInfo().toSQL();
    const type = 'x'.repeat(200000) + '(';

    const start = Date.now();
    const result = query.output([
      { name: 'col', type, notnull: 0, dflt_value: null },
    ]);
    const elapsed = Date.now() - start;

    expect(elapsed).to.be.below(1000);
    expect(result.col.maxLength).to.equal(null);
    expect(result.col.type).to.equal(type.toLowerCase());
  });
});
