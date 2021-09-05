import { testIsLikelyLorinczWebLogo } from
'./testIsLikelyLorinczWebLogo.js';
import { testLorinczWebLogoCommands } from
'./testLorinczWebLogoCommands.js';
import { testScanning } from
'./scanning/testScanning.js';
import { testTranslationToWebLogo } from
'./translation-to-weblogo/testTranslationToWebLogo.js';
import { wrapAndCall } from
'../../../helpers/wrapAndCall.js';

export function testLorinczWebLogo(logger) {
	wrapAndCall([
		testIsLikelyLorinczWebLogo,
		testLorinczWebLogoCommands,
		testScanning,
		testTranslationToWebLogo
	], logger);
};