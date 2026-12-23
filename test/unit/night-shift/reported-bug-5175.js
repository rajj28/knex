const { expect } = require('chai');

const knexMysql = require('../../../knex')({ client: 'mysql2' });
const knexSqlite = require('../../../knex')({ client: 'sqlite3' });
const knexBetterSqlite = require('../../../knex')({ client: 'better-sqlite3' });

function createTableSql(knex, withPrimary) {
  return knex.schema
    .createTable('t', (t) => {
      t.integer('id');
      withPrimary(t);
    })
    .toSQL()
    .map((q) => q.sql)
    .join(';');
}

describe('reported-bug-5175: primary() with constraintName in createTable', () => {
  [
    ['mysql2', knexMysql],
    ['sqlite3', knexSqlite],
    ['better-sqlite3', knexBetterSqlite],
  ].forEach(([name, knex]) => {
    describe(name, () => {
      it('uses constraintName from an options object', () => {
        const sql = createTableSql(knex, (t) =>
          t.primary(['id'], { constraintName: 'my_pk' })
        );
        expect(sql).to.include('constraint `my_pk` primary key (`id`)');
        expect(sql).to.not.include('constraintName');
        expect(sql).to.not.include('as `');
      });

      it('still accepts a plain string constraint name', () => {
        const sql = createTableSql(knex, (t) => t.primary(['id'], 'my_pk'));
        expect(sql).to.include('constraint `my_pk` primary key (`id`)');
      });

      it('emits no constraint clause when no name is given', () => {
        const sql = createTableSql(knex, (t) => t.primary(['id']));
        expect(sql).to.include('primary key (`id`)');
        expect(sql).to.not.include('constraint');
      });
    });
  });
});
