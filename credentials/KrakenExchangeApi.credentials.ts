import type { ICredentialType, INodeProperties } from 'n8n-workflow';

/**
 * Kraken Exchange Spot REST API credentials.
 *
 * Kraken uses a custom HMAC-SHA512 signature scheme:
 *   API-Sign = base64(HMAC-SHA512(base64Decode(apiSecret), uriPath + SHA256(nonce + postData)))
 *
 * The signature must be computed over the exact body bytes sent on the wire,
 * including the nonce. The declarative `authenticate` / `test` blocks cannot
 * express this, so signing is done in the node transport layer (GenericFunctions).
 * The credential test (POST /0/private/Balance) is implemented as a node-level
 * `credentialTest` method. A success response has an empty "error" array.
 *
 * The URI path used in the signature must include the version prefix
 * (for example "/0/private/Balance"). It is derived from the full request URL,
 * so the Base URL below should keep the "/0" suffix.
 */
export class KrakenExchangeApi implements ICredentialType {
	// Must equal the credential name the node asks for (see test/CredentialName.test.ts).
	name = 'krakenexchangeApi';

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
			description: 'The public API key generated in Kraken under Settings → API. It is sent in the "API-Key" header.',
		},
		{
			displayName: 'Private Key (API Secret)',
			name: 'apiSecret',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			required: true,
			description:
				'The base64-encoded private key shown when the API key was created. It is used to compute the HMAC-SHA512 "API-Sign" header.',
		},
		{
			displayName: 'Two-Factor Password / OTP',
			name: 'otp',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			description:
				'Only needed if two-factor authentication is enabled on this API key. It is sent as the "otp" body parameter on private requests.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.kraken.com/0',
			required: true,
			description:
				'Kraken Spot REST API base URL, including the "/0" version prefix. Public endpoints resolve to {baseUrl}/public/* and private endpoints to {baseUrl}/private/*.',
		},
		{
			displayName: 'Nonce Precision',
			name: 'noncePrecision',
			type: 'options',
			options: [
				{
					name: 'Milliseconds',
					value: 'ms',
				},
				{
					name: 'Microseconds',
					value: 'us',
				},
			],
			default: 'ms',
			description:
				'Timestamp precision used to generate the strictly increasing nonce. Do not switch from microseconds back to milliseconds on an existing key, because the nonce must never decrease.',
		},
		{
			displayName: 'Permissions Notice',
			name: 'permissionsNotice',
			type: 'notice',
			default: '',
			displayOptions: {
				show: {
					noncePrecision: ['ms', 'us'],
				},
			},
			// eslint-disable-next-line n8n-nodes-base/node-param-description-miscased-id
			description:
				'Kraken API permissions are granular. Grant only what your workflows need (Query Funds, Query Open/Closed Orders & Trades, Query Ledger Entries, Create & Modify Orders, Cancel/Close Orders, Deposit Funds, Withdraw Funds, Export Data, Earn). Missing permissions return "EGeneral:Permission denied".',
		},
	];
}
