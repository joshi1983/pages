import { validateIdentifier } from
'../../../parse-tree-analysis/validateIdentifier.js';

export function isIdentifier(s) {
	if (s.indexOf('.') !== -1)
		return false;
		// . is not allowed in a Lorincz WebLogo identifier.
		// . is used for object-oriented programming features like p.x

	return validateIdentifier(s) === undefined;
};