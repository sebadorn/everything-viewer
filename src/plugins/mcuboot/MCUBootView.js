import { t } from '../../ui/Language.js';
import { UI } from '../../ui/UI.js';
import { BaseView } from '../BaseView.js';


export class MCUBootView extends BaseView {


	static _imports = {};


	/**
	 *
	 * @param {import('./MCUBootParser').MCUBootParser} parser
	 */
	constructor( parser ) {
		super( parser, 'mcuboot' );
	}


	/**
	 *
	 * @private
	 * @param {object} data
	 * @returns {HTMLTableElement}
	 */
	_buildInfoTable( data ) {
		const asCode = [
			'magicBytes',
			'loadAddress',
			'tlvMagicBytes',
		];

		const byteItems = [
			'headerLength',
			'imageSize',
			'protectedTLVSize',
			'tlvLengthTotal',
		];

		const info = document.createElement( 'table' );
		info.classList.add( 'generic' );

		for( const key in data ) {
			let value = data[key];

			if( key === 'tlvs' ) {
				value = value.map(
					tlv => UI.buildTableRow(
						{ valueAsHTML: true },
						null,
						`<code>${tlv.type}</code>`,
						'<code>' + UI.formatSize( tlv.size, { useBinary: true, decimalPlaces: 2 } ) + '</code>'
					)
				);

				const subTable = document.createElement( 'table' );
				subTable.classList.add( 'generic' );
				subTable.append( UI.buildTableHeaderRow( t( 'type' ), t( 'size' ) ) );
				subTable.append( ...value );

				value = subTable;
			}
			else if( key === 'flags' ) {
				const list = document.createElement( 'ul' );
				list.classList.add( 'no-type' );

				value.forEach( flag => {
					const code = document.createElement( 'code' );
					code.textContent = flag;

					const item = document.createElement( 'li' );
					item.append( code );

					list.append( item );
				} );

				value = list;
			}
			else if( byteItems.includes( key ) ) {
				value = '<code>' + UI.formatSize( value, { useBinary: true, decimalPlaces: 2 } ) + '</code>';
			}
			else if( asCode.includes( key ) ) {
				value = `<code class="bytes">${value}</code>`;
			}

			const row = UI.buildTableRow(
				{ valueAsHTML: true },
				t( `fw.${key}`, t( key, key ) ),
				value
			);

			info.append( row );
		}

		return info;
	}


	/**
	 *
	 * @override
	 * @returns {Promise<void>}
	 */
	async load() {
		const data = await this.parser.parse();

		this.nodeView.appendChild( this._buildInfoTable( data ) );
		this.buildMetaNode();
		this._openWindow( { width: 800 } );
	}


};
