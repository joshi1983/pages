import { DataTypes } from
'../../../../../modules/parsing/other-languages/python/data-types/DataTypes.js';

export function testDataTypesParseAndStringify(logger) {
	const cases = [
		'',
		'bool',
		'bool|num',
		'bool|list|num',
		'bool|classInstance(className=turtle.Screen)',
		'bool|dict|list|num',
		'bool|dict|list|num|tuple',
		'dict',
		'classInstance(className=turtle.Screen)',
		'classInstance(className=turtle.Turtle)',
		'classInstance(className=x)',
		'classInstance(className=y)',
		'classInstance(className=y)|list',
		'list',
		'num',
		'tuple'
	];
	for (const s of cases) {
		const dataTypes = new DataTypes(s);
		const stringified = DataTypes.stringify(dataTypes);
		if (stringified !== s)
			logger(`Expected ${s} but the stringified result is ${stringified}`);
	}
};