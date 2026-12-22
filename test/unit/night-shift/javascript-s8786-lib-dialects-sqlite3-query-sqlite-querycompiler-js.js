'use strict';

const { expect } = require('chai');
const knex = require('../../../knex');

describe('sqlite3 columnInfo maxLength parsing', () => {
  it('parses long type strings without catastrophic backtracking', () => {
    const instance = knex({ client: 'sqlite3', useNullAsDefault: true });
    const query = instance('t').columnInfo().toSQL();
    const type = 'x'.repeat(30000) + '(' + '1'.repeat(30000);

    const start = Date.now();
    const result = query.output([
      { name: 'col', type, notnull: 0, dflt_value: null },
    ]);
    const elapsed = Date.now() - start;

    expect(elapsed).to.be.below(1000);
    expect(result.col.maxLength).to.equal(null);
    expect(result.col.type).to.equal(type.toLowerCase());
  });

  it('keeps the existing maxLength parsing behaviour', () => {
    const instance = knex({ client: 'sqlite3', useNullAsDefault: true });
    const query = instance('t').columnInfo().toSQL();
    const result = query.output([
      { name: 'a', type: 'varchar(255)', notnull: 0, dflt_value: null },
      { name: 'b', type: 'decimal(10,2)', notnull: 0, dflt_value: null },
      { name: 'c', type: 'int', notnull: 0, dflt_value: null },
    ]);

    expect(result.a.maxLength).to.equal('255');
    expect(result.a.type).to.equal('varchar');
    expect(result.b.maxLength).to.equal(null);
    expect(result.b.type).to.equal('decimal(10,2)');
    expect(result.c.maxLength).to.equal(null);
    expect(result.c.type).to.equal('int');
  });
});
