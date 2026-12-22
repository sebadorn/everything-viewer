/**
 * Get the value for the given key. Comparisons of strings are **case-insensitive**.
 * @param {object} o
 * @param {string} key
 * @returns {*}
 */
export function getValueForKey( o, key ) {
	key = String( key ).toLowerCase();

	const keys = Object.keys( o );

	for( let i = 0; i < keys.length; i++ ) {
		const k = keys[i];

		if( k.toLowerCase() === key ) {
			return o[k];
		}
	}

	return undefined;
};


/**
 *
 * @param {number|number[]} input
 * @param {string} [sep = ""]
 * @returns {string}
 */
export function formatHex( input, sep = '' ) {
	if( !Array.isArray( input ) ) {
		input = [input];
	}

	return input.map(
		v => Number( v ).toString( 16 ).padStart( 2, '0' )
	).join( sep );
};
