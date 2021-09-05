import { processScanTestCases } from '../../../processScanTestCases.js';
import { scan } from
'../../../../../modules/parsing/other-languages/lorincz-web-logo/scanning/scan.js';

export function testScan(logger) {
	const cases = [
		{
			'code': '',
			'tokens': []
		},{
			'code': 'wait',
			'tokens': []
		},{
			'code': ';',
			'tokens': []
		},{
			'code': 'learn x',
			'tokens': ['to', 'x']
		},{
			'code': 'x := 3',
			'tokens': ['make', '"x', '3']
		},{
			'code': 'new num := 0',
			'tokens': ['make', '"num', '0']
			// new num := foo 2
		},
		{
			'code': '# some comment',
			'tokens': ['; some comment']
		},
		{
			'code': '#some comment',
			'tokens': [';some comment']
		},
		{
			'code': '//some comment',
			'tokens': ['; some comment']
		},
		{
			'code': '# !^%&|#//', 
			'tokens': ['; !^%&|#//']
			// we don't want code that splits operators from splitting up comments.
		},
		{
			'code': 'f 100',
			'tokens': ['forward', '100']
		},
		{
			'code': 'rep 2 {f 100}',
			'tokens': ['repeat', '2', '[', 'forward', '100', ']']
		},
		{
			'code': 'learn p',
			'tokens': ['to', 'p']
		},
		{
			'code': 'learn p {}',
			'tokens': ['to', 'p', 'end']
		},
		{
			'code': 'learn p {',
			'tokens': ['to', 'p', 'end']
			// we want the 'end' even if the source Lorincz Web Logo code erroneously does not close the procedure.
		},
		{
			'code': `learn p {
				rep 3 {}
			}`,
			'tokens': ['to', 'p', '\n', 'repeat', '3', '[', ']', '\n', 'end']
		},
		{
			'code': 'f 1; l 2;',
			'tokens': ['forward', '1', 'left', '2']
		},
		{
			'code': 'print !x',
			'tokens': ['print', 'not', ':x']
		},
		{
			'code': 'print x|y',
			'tokens': ['print', ':x', '|', ':y']
		},
		{
			'code': 'print x&y',
			'tokens': ['print', ':x', '&', ':y']
		}
	];
	processScanTestCases(cases, scan, logger);
};