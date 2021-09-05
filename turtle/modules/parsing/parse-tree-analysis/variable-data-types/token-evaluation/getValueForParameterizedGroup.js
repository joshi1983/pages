import { Command } from '../../../Command.js';
import { convertArgsUsingArgsInfo } from
'../../../execution/instructions/data-type-converters/convertArgsUsingArgsInfo.js';
import { getCommandGroups } from
'../../../../command-groups/getCommandGroups.js';
import { getDescendentsOfType } from
'../../../generic-parsing-utilities/getDescendentsOfType.js';
import { getMethodNameForCommand } from
'../../../getMethodNameForCommand.js';
import { getSpecialCommandResult, isSpecialCommand } from './getSpecialCommandResult.js';
import { getTreeRoot } from
'../../../generic-parsing-utilities/getTreeRoot.js';
import { ParseTreeTokenType } from
'../../../ParseTreeTokenType.js';
await Command.asyncInit();

const commandGroups = getCommandGroups(undefined);

export function getValueForParameterizedGroup(token, tokenValueMap) {
	const info = Command.getCommandInfo(token.val);
	if (info === undefined) {
		// find corresponding procedure.
		const root = getTreeRoot(token);
		const procedureName = token.val.toLowerCase();
		const procs = root.children.filter(c =>
			c.type === ParseTreeTokenType.PROCEDURE_START_KEYWORD &&
			c.children.length > 1 &&
			typeof c.children[0].val === 'string' &&
			c.children[0].val.toLowerCase() === procedureName
		);
		for (const proc of procs) {
			const instructionList = proc.children[2];
			if (instructionList !== undefined &&
			instructionList.children.length !== 0 &&
			instructionList.type === ParseTreeTokenType.LIST) {
				const lastChild = instructionList.children[instructionList.children.length - 1];
				if (lastChild.type === ParseTreeTokenType.PARAMETERIZED_GROUP &&
				lastChild.children.length === 1 &&
				tokenValueMap.has(lastChild.children[0])) {
					const outputCommand = Command.getCommandInfo(lastChild.val);
					if (outputCommand !== undefined &&
					outputCommand.primaryName === 'output') {
						const outputCalls = getDescendentsOfType(instructionList,
							ParseTreeTokenType.PARAMETERIZED_GROUP).
							filter(function(t) {
								const outputCommandInfo = Command.getCommandInfo(t.val);
								return outputCommandInfo !== undefined &&
								(outputCommandInfo.primaryName === 'output' ||
								outputCommandInfo.primaryName === 'stop');
							});
						if (outputCalls.length === 1)
							return tokenValueMap.get(lastChild.children[0]);
					}
				}
			}
		}
	}
	else {
		if (isSpecialCommand(info))
			return getSpecialCommandResult(info, token, tokenValueMap);
		const argCount = Command.getArgCount(info);
		if ((token.parentNode.type !== ParseTreeTokenType.CURVED_BRACKET_EXPRESSION || !argCount.isFlexible) &&
		token.children.length !== argCount.defaultCount)
			return; // don't continue when argument count is invalid.
		let argValues = [];
		for (let i = 0; i < token.children.length; i++) {
			const child = token.children[i];
			const val = tokenValueMap.get(child);
			if (val !== undefined && val !== null) {
				argValues.push(val);
			}
			else
				break;
		}
		if (argValues.length === token.children.length) {
			argValues = convertArgsUsingArgsInfo(argValues, info.args);
			try {
				const group = commandGroups.get(info.commandGroup);
				let name = getMethodNameForCommand(info.primaryName);
				let f = group[name];
				if (f === undefined)
					f = group.prototype[name];
				const result = f(...argValues);
				if (typeof result === 'number' && isNaN(result))
					return undefined;
				return result;
			}
			catch (e) {
				// If an error is thrown trying to evaluate, just ignore it.
			}
		}
	}
};