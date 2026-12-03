/**
 * Copyright (c) 2026 Velocity BPA
 * Licensed under the Business Source License 1.1
 */

import { KrakenExchange } from '../nodes/KrakenExchange/KrakenExchange.node';
import { KrakenExchangeApi } from '../credentials/KrakenExchangeApi.credentials';

// n8n attaches a credential to a node by type name. If the name the node asks
// for is not a name this package provides, the credential cannot be selected.
describe('Credential type name', () => {
  it('should ask for a credential type that the package provides', () => {
    const node = new KrakenExchange();
    const provided = [new KrakenExchangeApi().name];
    const asked = (node.description.credentials || []).map((c) => c.name);

    expect(asked.length).toBeGreaterThan(0);
    for (const name of asked) {
      expect(provided).toContain(name);
    }
  });
});
