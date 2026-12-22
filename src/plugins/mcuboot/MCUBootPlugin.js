import { Plugin, Priority } from '../Plugin.js';
import { MCUBootParser } from './MCUBootParser.js';


export class MCUBootPlugin extends Plugin {


	/**
	 *
	 * @override
	 * @param {import('../Registry.js').ImportData} fileInfo
	 * @returns {number}
	 */
	canHandleImport( fileInfo ) {
		return fileInfo.mimeType === 'application/x-mcuboot' ? Priority.HIGH : Priority.NONE;
	}


	/**
	 *
	 * @override
	 * @returns {Promise<MCUBootParser>}
	 */
	async getParser() {
		if( this._parser ) {
			return this._parser;
		}

		const { MCUBootParser } = await import(
			/* webpackChunkName: "mcubootparser" */
			'./MCUBootParser.js'
		);

		this._parser = new MCUBootParser( this._importData );

		return this._parser;
	}


	/**
	 * 
	 * @override
	 * @returns {Promise<MCUBootView>}
	 */
	async getView() {
		if( this._view ) {
			return this._view;
		}

		const { MCUBootView } = await import(
			/* webpackChunkName: "mcubootview" */
			'./MCUBootView.js'
		);

		this._view = new MCUBootView( await this.getParser() );

		return this._view;
	}


};
