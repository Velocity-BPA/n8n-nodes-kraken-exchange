/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import type { ICredentialType, INodeProperties } from 'n8n-workflow';

/**
 * Kraken Spot REST API credentials.
 *
 * Kraken private endpoints use custom HMAC-SHA512 signing that depends on the
 * per-request nonce and the exact POST body. Because of that, signing cannot be
 * expressed through n8n's declarative `authenticate` block. It is performed in
 * the node transport layer instead:
 *
 *   nonce     = strictly increasing uint64, for example Date.now() * 1000
 *   postData  = URL-encoded body (including nonce and optional otp)
 *   sha256    = SHA256(nonce + postData)                     -> raw bytes
 *   message   = uriPath ("/0/private/Balance") + sha256 bytes
 *   API-Sign  = base64(HMAC-SHA512(message, base64decode(apiSecret)))
 *
 * Headers sent: API-Key, API-Sign, Content-Type.
 */
export class KrakenExchangeApi implements ICredentialType {
	name = 'krakenExchangeApi';

	displayName = 'Kraken Exchange API';

	documentationUrl = 'https://docs.kraken.com/api/docs/guides/spot-rest-auth';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			required: true,
			description:
				'Public API key generated in Kraken under Settings → API. Grant only the permissions your workflows need, such as Query Funds or Create & Modify Orders.',
		},
		{
			displayName: 'API Secret (Private Key)',
			name: 'apiSecret',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			required: true,
			description:
				'Base64-encoded private key shown once when the API key is created. Used as the HMAC-SHA512 signing key after base64 decoding.',
		},
		{
			displayName: '2FA / OTP Password',
			name: 'otp',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			description:
				'Optional. Required only if a password (static 2FA) is set on this API key. It is sent as the "otp" body parameter on private requests.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.kraken.com/0',
			required: true,
			description:
				'Kraken Spot REST API base URL, including the version segment. The URI path used for signing is derived from this URL, for example "/0/private/Balance".',
		},
		{
			displayName: 'Nonce Notice',
			name: 'nonceNotice',
			type: 'notice',
			default: '',
			description:
				'Nonces must be strictly increasing per API key. Do not share one key across parallel workflows unless a nonce window is configured on the key in the Kraken UI.',
		},
	];
}