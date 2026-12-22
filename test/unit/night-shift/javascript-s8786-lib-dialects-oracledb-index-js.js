const { expect } = require('chai');
const Client_Oracledb = require('../../../lib/dialects/oracledb');

describe('Oracledb client version parsing', () => {
  it('rejects long invalid version strings without super-linear backtracking', () => {
    const input = '1'.repeat(200000) + 'xy';
    const start = Date.now();
    const client = new Client_Oracledb({ client: 'oracledb', version: input });
    const elapsed = Date.now() - start;

    expect(client.version).to.be.null;
    expect(elapsed).to.be.below(1000);
  });
});
