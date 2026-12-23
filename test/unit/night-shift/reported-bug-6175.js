'use strict';

const { expect } = require('chai');
const knex = require('../../../knex')({ client: 'mysql' });

describe('raw with missing sql and bindings', () => {
  it('does not throw when sql is undefined and named bindings are given', () => {
    const result = knex.raw(undefined, { a: 1 }).toSQL();
    expect(result.sql).to.equal('');
    expect(result.bindings).to.deep.equal([]);
  });

  it('does not throw when sql is null and named bindings are given', () => {
    const result = knex.raw(null, { a: 1 }).toSQL();
    expect(result.sql).to.equal('');
    expect(result.bindings).to.deep.equal([]);
  });

  it('does not throw when sql is undefined and positional bindings are given', () => {
    const result = knex.raw(undefined, [1]).toSQL();
    expect(result.sql).to.equal('');
    expect(result.bindings).to.deep.equal([]);
  });

  it('does not throw when sql is undefined and no bindings are given', () => {
    const result = knex.raw(undefined).toSQL();
    expect(result.sql).to.equal('');
    expect(result.bindings).to.deep.equal([]);
  });

  it('still compiles named bindings', () => {
    const result = knex
      .raw('select * from users where id = :id', { id: 1 })
      .toSQL();
    expect(result.sql).to.equal('select * from users where id = ?');
    expect(result.bindings).to.deep.equal([1]);
  });

  it('still compiles positional bindings', () => {
    const result = knex
      .raw('select * from users where id = ?', [1])
      .toSQL();
    expect(result.sql).to.equal('select * from users where id = ?');
    expect(result.bindings).to.deep.equal([1]);
  });
});
