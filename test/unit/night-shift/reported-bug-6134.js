const { expect } = require('chai');

const knex = require('../../../knex')({ client: 'pg' });

describe('reported-bug-6134: raw named bindings with a dollar sign', () => {
  it('binds a named key that contains a dollar sign', () => {
    const { sql, bindings } = knex
      .raw('select * from s where x in (:status$in)', { status$in: 'active' })
      .toSQL();
    expect(sql).to.equal('select * from s where x in (?)');
    expect(bindings).to.deep.equal(['active']);
  });

  it('leaves a Postgres cast next to a named binding alone', () => {
    const { sql, bindings } = knex
      .raw('select a::text from t where b = :b', { b: 1 })
      .toSQL();
    expect(sql).to.equal('select a::text from t where b = ?');
    expect(bindings).to.deep.equal([1]);
  });

  it('keeps binding a bound key that is followed by a dollar sign', () => {
    const { sql, bindings } = knex
      .raw('select :a$b', { a: 1 })
      .toSQL();
    expect(sql).to.equal('select ?$b');
    expect(bindings).to.deep.equal([1]);
  });

  it('leaves a dollar-sign name that is not in the bindings unchanged', () => {
    const { sql, bindings } = knex
      .raw('select :missing$x from t', {})
      .toSQL();
    expect(sql).to.equal('select :missing$x from t');
    expect(bindings).to.deep.equal([]);
  });
});
