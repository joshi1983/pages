import { ArrayUtils } from
'../../../ArrayUtils.js';
import { fetchJson } from
'../../../fetchJson.js';
import { sanitizeMigrationInfo } from
'../../../components/code-editor/code-fixer/fixers/helpers/sanitizeMigrationInfo.js';

export const migrationData = await fetchJson('json/logo-migrations/lorinczWebLogoInterpreter.json');
sanitizeMigrationInfo(migrationData);
const commandsMap = new Map();
for (const commandInfo of migrationData.commands) {
	const names = [commandInfo.primaryName];
	if (commandInfo.names !== undefined)
		ArrayUtils.pushAll(names, commandInfo.names);
	for (const name of names) {
		commandsMap.set(name.toLowerCase(), commandInfo);
	}
}

export class LorinczWebLogoCommands {
	static getCommandInfo(name) {
		return commandsMap.get(name.toLowerCase());
	}
	
	static getCommandsMap() {
		return commandsMap;
	}
};