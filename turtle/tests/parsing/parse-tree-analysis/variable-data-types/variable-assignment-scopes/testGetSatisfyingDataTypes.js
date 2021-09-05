import { assertEquals } from
'../../../../helpers/assertEquals.js';
import { Command } from
'../../../../../modules/parsing/Command.js';
import { DataTypes } from
'../../../../../modules/parsing/data-types/DataTypes.js';
import { getCachedParseTreeFromCode } from
'../../../../helpers/getCachedParseTreeFromCode.js';
import { getMockTokenTypesMap } from
'./getMockTokenTypesMap.js';
import { getMockTokenValuesMap } from
'./getMockTokenValuesMap.js';
import { commandsToOperator, getSatisfyingDataTypes } from
'../../../../../modules/parsing/parse-tree-analysis/variable-data-types/variable-assignment-scopes/getSatisfyingDataTypes.js';
import { Operators } from
'../../../../../modules/parsing/Operators.js';
import { prefixWrapper } from
'../../../../helpers/prefixWrapper.js';
import { wrapAndCall } from
'../../../../helpers/wrapAndCall.js';
await DataTypes.asyncInit();

function testCommandsToOperator(logger) {
	for (const [primaryName, operatorSymbol] of commandsToOperator) {
		const commandInfo = Command.getCommandInfo(primaryName);
		if (commandInfo === undefined)
			logger(`Unable to find command information for name ${primaryName}`);
		else 
			assertEquals(commandInfo.primaryName, primaryName, logger);
		
		const operatorInfo = Operators.getOperatorInfo(operatorSymbol);
		if (operatorInfo === undefined)
			logger(`Unable to find operator information for symbol ${operatorSymbol}`);
	}
}

function testGeneral(logger) {
	const cases = [
		{'code': ':x',
			'types': 'bool'
			// :x must be true for this case.  true is a bool.
		},
		{'code': ':x = 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'int(max=3,min=3)'},
		{'code': ':x < 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(max=3)'},
		{'code': '3 < :x',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(min=3)'},
		{'code': ':x <= 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(max=3)'},
		{'code': '3 <= :x',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(min=3)'},
		{'code': ':x > 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(min=3)'},
		{'code': '3 > :x',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(max=3)'},
		{'code': ':x >= 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(min=3)'},
		{'code': '3 >= :x',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(max=3)'},
		{'code': ':x < "hi',
			'tokenTypes': [
				{'token': {'val': 'hi'},
					'types': 'string(minlen=2)'
				}
			],
			'tokenValues': [
				{'token': {'val': 'hi'},
					'value': 'hi'
				}
			],
			'types': 'string'},
		{'code': ':x <= "hi',
			'tokenTypes': [
				{'token': {'val': 'hi'},
					'types': 'string(minlen=2)'
				}
			],
			'tokenValues': [
				{'token': {'val': 'hi'},
					'value': 'hi'
				}
			],
			'types': 'string'},
		{'code': ':x > "hi',
			'tokenTypes': [
				{'token': {'val': 'hi'},
					'types': 'string(minlen=2)'
				}
			],
			'tokenValues': [
				{'token': {'val': 'hi'},
					'value': 'hi'
				}
			],
			'types': 'string'},
		{'code': ':x >= "hi',
			'tokenTypes': [
				{'token': {'val': 'hi'},
					'types': 'string(minlen=2)'
				}
			],
			'tokenValues': [
				{'token': {'val': 'hi'},
					'value': 'hi'
				}
			],
			'types': 'string'},
		{'code': ':x = "hi',
			'tokenTypes': [
				{'token': {'val': 'hi'},
					'types': 'string(minlen=2)'
				}
			],
			'tokenValues': [
				{'token': {'val': 'hi'},
					'value': 'hi'
				}
			],
			'types': 'string(minlen=2)'},
		{'code': ':x = true',
			'tokenTypes': [
				{'token': {'val': true},
					'types': 'bool'
				}
			],
			'tokenValues': [
				{'token': {'val': true},
					'value': true
				}
			],
			'types': 'bool'},
		{'code': ':x = false',
			'tokenTypes': [
				{'token': {'val': false},
					'types': 'bool'
				}
			],
			'tokenValues': [
				{'token': {'val': false},
					'value': false
				}
			],
			'types': 'bool'},
		{'code': 'equal? :x false',
			'tokenTypes': [
				{'token': {'val': false},
					'types': 'bool'
				}
			],
			'tokenValues': [
				{'token': {'val': false},
					'value': false
				}
			],
			'types': 'bool'},
		{'code': 'less? :x 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(max=3)'},
		{'code': 'lessEqual? :x 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(max=3)'},
		{'code': 'greater? :x 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(min=3)'},
		{'code': 'greaterEqual? :x 3',
			'tokenTypes': [
				{'token': {'val': 3},
					'types': 'int(max=3,min=3)'
				}
			],
			'tokenValues': [
				{'token': {'val': 3},
					'value': 3
				}
			],
			'types': 'num(min=3)'},
		{'code': 'color? :x', 'types': 'color'},
		{'code': 'string? :x', 'types': 'string'},
		{'code': 'finite? :x', 'types': 'num(finite)'},
		{'code': 'number? :x', 'types': 'num'},
		{'code': 'boolean? :x', 'types': 'bool'},
		{'code': 'list? :x', 'types': 'list'},
		{'code': '(list? :x)', 'types': 'list'},
		{'code': 'list? :y', 'types': undefined},
		{'code': 'or list? :x number? :x', 'types': 'list|num'},
		{'code': 'or list? :x (1 < 2)', 'types': undefined},
		{'code': '(or list? :x list? :x (1 < 2))', 'types': undefined},
		{'code': 'or true list? :x', 'types': undefined},
		{'code': 'or (1 < 2) list? :x', 'types': undefined},
		{'code': 'and color? :x number? :x', 'types': 'int'},
		{'code': 'and number? :x color? :x', 'types': 'int'},
		{'code': ':x <> transparent',
			'tokenTypes': [
				{'token': {'val': 'transparent'},
					'types': 'transparent'
				}
			],
			'types': 'alphacolor|bool|easing|gradient|list|num|plist|string'
				// the result should not include transparent
		},
	];
	cases.forEach(function(caseInfo, index) {
		const plogger = prefixWrapper(`Case ${index}, code=${caseInfo.code}`, logger);
		const tree = getCachedParseTreeFromCode(caseInfo.code, plogger);
		const conditionToken = tree.root.children[0];
		const tokenTypesMap = getMockTokenTypesMap(tree.root, caseInfo.tokenTypes, plogger);
		const tokenValuesMap = getMockTokenValuesMap(tree.root, caseInfo.tokenValues, plogger);
		const result = getSatisfyingDataTypes(conditionToken, 'x', tokenTypesMap, tokenValuesMap);
		if (result === undefined) {
			if (caseInfo.types !== undefined)
				plogger(`Expected ${caseInfo.types} but got undefined`);
		}
		else {
			const resultString = DataTypes.stringify(result);
			if (caseInfo.types === undefined)
				plogger(`Expected undefined but got ${resultString}`);
			else if (resultString !== caseInfo.types)
				plogger(`Expected ${caseInfo.types} but got ${resultString}`);
		}
	});
}

export function testGetSatisfyingDataTypes(logger) {
	wrapAndCall([
		testCommandsToOperator,
		testGeneral
	], logger);
};