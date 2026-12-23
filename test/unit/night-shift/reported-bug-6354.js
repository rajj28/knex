const { expect } = require('chai');

const knex = require('../../../knex')({ client: 'pg' });

function schemaStatements(build) {
  return knex.schema
    .table('t', (t) => build(t))
    .toSQL();
}

function findStatement(statements, text) {
  return statements.find((s) => s.sql.includes(text));
}

describe('reported-bug-6354: postgres index/unique predicate bindings', () => {
  it('index() with predicate sends the predicate bindings', () => {
    const statements = schemaStatements((t) =>
      t.index(['a'], 'i', { predicate: knex.where('b', 5) })
    );
    const stmt = findStatement(statements, 'create index');
    expect(stmt.sql).to.equal(
      'create index "i" on "t" ("a") where "b" = ?'
    );
    expect(stmt.bindings).to.deep.equal([5]);
  });

  it('unique() with predicate sends the predicate bindings', () => {
    const statements = schemaStatements((t) =>
      t.unique(['a'], {
        indexName: 'u',
        predicate: knex.where('b', 5),
        useConstraint: false,
      })
    );
    const stmt = findStatement(statements, 'create unique index');
    expect(stmt.sql).to.equal(
      'create unique index "u" on "t" ("a") where "b" = ?'
    );
    expect(stmt.bindings).to.deep.equal([5]);
  });

  it('index() without predicate keeps empty bindings', () => {
    const statements = schemaStatements((t) => t.index(['a'], 'i'));
    const stmt = findStatement(statements, 'create index');
    expect(stmt.sql).to.equal('create index "i" on "t" ("a")');
    expect(stmt.bindings).to.deep.equal([]);
  });

  it('index() with a predicate that has no values keeps empty bindings', () => {
    const statements = schemaStatements((t) =>
      t.index(['a'], 'i', { predicate: knex.whereNull('b') })
    );
    const stmt = findStatement(statements, 'create index');
    expect(stmt.sql).to.equal(
      'create index "i" on "t" ("a") where "b" is null'
    );
    expect(stmt.bindings).to.deep.equal([]);
  });
});
