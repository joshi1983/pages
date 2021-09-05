export class DataTypeTokenType {
	static getNameFor(typeInt) {
		return names[typeInt];
	}
};

const names = [
	'ASSIGNMENT', // for example, className=turtle.Screen
	'ATTRIBUTES_EXPRESSION', // for example, (className=turtle.Screen)
	'NAME', // for example, list
	'TREE_ROOT',
];

names.forEach(function(key, index) {
	DataTypeTokenType[key] = index;
});