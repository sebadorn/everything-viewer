import { formatHex } from '../../utils.js';
import { BaseParser } from '../BaseParser.js';


export class MCUBootParser extends BaseParser {


	/**
	 *
	 * @param {import('../Registry.js').ImportData} data
	 */
	constructor( data ) {
		super( data );
	}


	/**
	 *
	 * @private
	 * @param {number} flags
	 * @returns {string[]}
	 */
	_getFlagNames( flags ) {
		const list = [];
		const indices = [0x1, 0x4, 0x8, 0x10, 0x20, 0x100, 0x200, 0x400, 0x800];
		const names = [
			'IMAGE_F_PIC',
			'IMAGE_F_ENCRYPTED_AES128',
			'IMAGE_F_ENCRYPTED_AES256',
			'IMAGE_F_NON_BOOTABLE',
			'IMAGE_F_RAM_LOAD',
			'IMAGE_F_ROM_FIXED',
			'IMAGE_F_COMPRESSED_LZMA1',
			'IMAGE_F_COMPRESSED_LZMA2',
			'IMAGE_F_COMPRESSED_ARM_THUMB_FLT',
		];

		for( let i = 0; i < indices.length; i++ ) {
			if( flags & indices[i] ) {
				list.push( names[i] );
			}
		}

		return list;
	}


	/**
	 *
	 * @private
	 * @param {number} flag
	 * @returns {number|string}
	 */
	_getTLVType( flag ) {
		const map = {
			'IMAGE_TLV_KEYHASH': 0x01,
			'IMAGE_TLV_PUBKEY': 0x02,
			'IMAGE_TLV_SHA256': 0x10,
			'IMAGE_TLV_SHA384': 0x11,
			'IMAGE_TLV_SHA512': 0x12,
			'IMAGE_TLV_RSA2048_PSS': 0x20,
			'IMAGE_TLV_ECDSA_SIG': 0x22,
			'IMAGE_TLV_RSA3072_PSS': 0x23,
			'IMAGE_TLV_ED25519': 0x24,
			'IMAGE_TLV_SIG_PURE': 0x25,
			'IMAGE_TLV_ENC_RSA2048': 0x30,
			'IMAGE_TLV_ENC_KW': 0x31,
			'IMAGE_TLV_ENC_EC256': 0x32,
			'IMAGE_TLV_ENC_X25519': 0x33,
			'IMAGE_TLV_DEPENDENCY': 0x40,
			'IMAGE_TLV_SEC_CNT': 0x50,
			'IMAGE_TLV_BOOT_RECORD': 0x60,
			'IMAGE_TLV_DECOMP_SIZE': 0x70,
			'IMAGE_TLV_DECOMP_SHA': 0x71,
			'IMAGE_TLV_DECOMP_SIGNATURE': 0x72,
			'IMAGE_TLV_COMP_DEC_SIZE': 0x73,
		};

		for( const key in map ) {
			const value = map[key];

			if( value == flag ) {
				return key;
			}
		}

		return flag;
	}


	/**
	 *
	 * @returns {Promise<void>}
	 */
	async parse() {
		const bytes = new Uint8Array( await this.getArrayBuffer() );

		const data = {};

		data.magicBytes = formatHex( [bytes[0], bytes[1], bytes[2], bytes[3]], ' ' );
		data.loadAddress = formatHex( [bytes[4], bytes[5], bytes[6], bytes[7]], ' ' );
		data.headerLength = Number( `0x${formatHex( [bytes[9], bytes[8]] )}` );
		data.protectedTLVSize = Number( `0x${formatHex( [bytes[11], bytes[10]] )}` );
		data.imageSize = Number( `0x${formatHex( [bytes[15], bytes[14], bytes[13], bytes[12]] )}` );

		const flags = Number( `0x${formatHex( [bytes[19], bytes[18], bytes[17], bytes[16]] )}` );
		data.flags = this._getFlagNames( flags );

		data.version = `${bytes[20]}.${bytes[21]}.${bytes[22]}+${bytes[23]}`;

		const offset = data.headerLength + data.imageSize;

		data.tlvMagicBytes = formatHex( [bytes[offset], bytes[offset + 1]], ' ' );
		data.tlvLengthTotal = Number( `0x${formatHex( [bytes[offset + 3], bytes[offset + 2]] )}` );

		let offTlv = offset + 4;
		data.tlvs = [];

		while( offTlv < offset + data.tlvLengthTotal ) {
			const tlv = {
				type: this._getTLVType( Number( `0x${formatHex( [bytes[offTlv + 1], bytes[offTlv]] )}` ) ),
				size: Number( `0x${formatHex( [bytes[offTlv + 3], bytes[offTlv + 2]] )}` ),
			};

			data.tlvs.push( tlv );

			offTlv += 4 + tlv.size;
		}

		return data;
	}


};
