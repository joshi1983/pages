import { DataTypes } from
'../../../modules/parsing/other-languages/python/data-types/DataTypes.js';
import { DataTypeTokenType } from
'../../../modules/parsing/other-languages/python/data-types/data-type-parsing/DataTypeTokenType.js';
import { initGenericParsing } from
'../../helpers/initGenericParsing.js';
import { parseDataTypeString } from
'../../../modules/parsing/other-languages/python/data-types/data-type-parsing/parseDataTypeString.js';
import { ready } from '../../../modules/ready.js';

let dataTypeCode = `classInstance(className=x)`;

function init() {
	initGenericParsing(DataTypeTokenType, parseDataTypeString, dataTypeCode);
}

ready(init);