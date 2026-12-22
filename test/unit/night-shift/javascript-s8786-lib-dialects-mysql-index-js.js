const { expect } = require('chai');
const Client_MySQL = require('../../../lib/dialects/mysql');

describe('MySQL client version parsing', () => {
  it('parses long version strings without super-linear backtracking', () => {
    const input = '1'.repeat(100000) + '.' + '2'.repeat(100000) + '.mariadb';
    const client = new Client_MySQL({ client: 'mysql', connection: null });
    const start = Date.now();
    const result = client._parseVersion(input);
    const elapsed = Date.now() - start;

    expect(result).to.deep.equal({ version: null, isMariaDB: true });
    expect(elapsed).to.be.below(1000);
  });
});
