import { Command } from
'../../../Command.js';
import { getDescendentsOfType } from
'../../../generic-parsing-utilities/getDescendentsOfType.js';
import { LogoParser } from
'../../../LogoParser.js';
import { ParseLogger } from
'../../../loggers/ParseLogger.js';
import { ParseTreeTokenType } from
'../../../ParseTreeTokenType.js';
import { validateIdentifier } from
'../../../parse-tree-analysis/validateIdentifier.js';

await Command.asyncInit();

export const returnTrueNames = new Set([
	'arcLeft', 'arcLines', 'arcRight',
	'backward', 'circleLeft', 'circleRight',
	'drawArcLineShape', 'drawArcLineShapes', 'ellipse',
	'forward', 'heading', 'jumpBackward', 'jumpForward',
	'jumpLeft', 'jumpRight', 'label', 'orientation', 'rect'
]);
export const returnFalseNames = new Set([
	'setHeading', 'setTurtleState', 'setOrientation'
]);

function contains(calls, primaryNames) {
	return calls.some(function(callToken) {
		const info = Command.getCommandInfo(callToken.val);
		if (info === undefined ||
		primaryNames.has(info.primaryName))
			return true;
	});
}

export function shouldInitialHeadingBeSetTo90(code) {
	const parseLogger = new ParseLogger();
	const tree = LogoParser.getParseTree(code, parseLogger);
	if (tree === undefined)
		return true;
		// assume we want to set the heading when we don't really know.
	
	for (const child of tree.children) {
		if (child.type !== ParseTreeTokenType.PROCEDURE_START_KEYWORD) {
			const calls = getDescendentsOfType(child, ParseTreeTokenType.PARAMETERIZED_GROUP);
			if (contains(calls, returnTrueNames))
				return true;

			if (contains(calls, returnFalseNames))
				return false;
			
			const leafs = getDescendentsOfType(child, ParseTreeTokenType.LEAF);
			if (leafs.some(leaf => validateIdentifier(leaf.val) === undefined))
				return true;
		}
	}
	return false;
};