import { addMissingImports } from
'../../../../../../modules/parsing/other-languages/python/new-translation-to-weblogo/parse-tree-simplifiers/addMissingImports.js';
import { processTestCases } from
'./processTestCases.js';

export function testAddMissingImports(logger) {
	const cases = [
		{'code': '', 'changed': false},
		{'code': 'import turtle', 'changed': false},
		{'code': `def turtle():
	pass`, 'changed': false},
		{'code': `class turtle:
	pass`, 'changed': false},
		{'code': `class turtle:
	def forward():
		pass

turtle.forward()`, 'changed': false},
		{'code': `class turtle:
	def forward(num):
		pass

turtle.forward(100)`, 'changed': false},
		{'code': `class turtle:
	pass
print turtle()`, 'changed': false},
		{'code': `def turtle():
	pass
print turtle()`, 'changed': false},
		{'code': `turtle = 3
print turtle`, 'changed': false},
		{'code': `forward = 3
print forward`, 'changed': false},
		{'code': `import math
import turtle`, 'changed': false},
		{'code': `import math
import turtle

print math.sin(2)`, 'changed': false},
		{'code': 'turtle.forward(100)',
		'out': `import turtle
turtle.forward(100)`},
		{'code': 'print math.sin(2)',
		'out': `import math
print math.sin(2)`},
		{'code': 'forward(100)',
		'out': `import turtle
turtle.forward(100)`},
	];
	processTestCases(cases, addMissingImports, logger);
};