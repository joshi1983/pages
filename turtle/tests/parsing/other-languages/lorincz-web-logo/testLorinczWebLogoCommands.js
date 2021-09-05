import { LorinczWebLogoCommands } from
'../../../../modules/parsing/other-languages/lorincz-web-logo/LorinczWebLogoCommands.js';

export function testLorinczWebLogoCommands(logger) {
	const testCommandName = 'f';
	const info = LorinczWebLogoCommands.getCommandInfo(testCommandName);
	if (typeof info !== 'object' || info === null)
		logger(`Expected an information object for name ${testCommandName} but found ${info}`);
	else if (info.primaryName !== 'forward')
		logger(`Expected primaryName of information for name ${testCommandName} to be 'forward' but found ${info.primaryName}`);
};
