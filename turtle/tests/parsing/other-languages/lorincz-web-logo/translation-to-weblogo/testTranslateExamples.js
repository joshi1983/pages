import { exceptionToString } from
'../../../../../modules/exceptionToString.js';
import { lorinczWebLogoExamples } from
'../../../../helpers/parsing/lorinczWebLogoExamples.js';
import { prefixWrapper } from
'../../../../helpers/prefixWrapper.js';
import { translateLorinczWebLogoToWebLogo } from
'../../../../../modules/parsing/other-languages/lorincz-web-logo/translation-to-weblogo/translateLorinczWebLogoToWebLogo.js';

export function testTranslateExamples(logger) {
	lorinczWebLogoExamples.forEach(function(code, index) {
		const plogger = prefixWrapper(`Case ${index}, code=${code}`, logger);
		try {
			const translated = translateLorinczWebLogoToWebLogo(code);
			if (typeof translated !== 'string')
				plogger(`Expected a string but found ${translated}`);
		}
		catch (e) {
			console.error(e);
			plogger(`Exception thrown e=${exceptionToString(e)}`);
		}
	});
};