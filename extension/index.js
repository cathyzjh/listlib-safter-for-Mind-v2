import ArgumentType from '../utils/argument-type';
import BlockType from '../utils/block-type';
import DataType from '../utils/data-type';
import {setLocaleData, formatMessage, setLocale} from '../utils/translation';
import LocaleData from './locales';
import blockIconURI from './icon/blockIcon.svg';
import menuIconURI from './icon/menuIcon.svg';
import definitions from './blocks.json';
import Func from './func';

setLocaleData(LocaleData);
const message = id => formatMessage({id, default: LocaleData.en[id] || id});
const types = {command: BlockType.COMMAND, reporter: BlockType.REPORTER, boolean: BlockType.BOOLEAN};

class Extension {
    constructor(runtime, extensionId) {
        this.runtime = runtime;
        this.funcs = new Func(runtime, extensionId);
    }
    setLocale(locale) { setLocale(locale); }
    getCodePrimitives() { return this.funcs; }
    getInfo() {
        return {
            name: message('extension.name'),
            blockIconURI, menuIconURI, blockIconWidth: 50, blockIconHeight: 40,
            color1: '#2962FF', color2: '#2454D6', color3: '#1D44AD',
            blocks: definitions.map(definition => {
                const args = {};
                Object.keys(definition.arguments).forEach(key => {
                    const item = definition.arguments[key];
                    args[key] = {
                        type: item.type === 'number' ? ArgumentType.NUMBER : ArgumentType.STRING,
                        defaultValue: item.default
                    };
                    if (item.type === 'dropdown') args[key].menu = 'statistics';
                });
                const block = {
                    opcode: definition.opcode,
                    blockType: types[definition.kind],
                    text: message('block.' + definition.opcode),
                    arguments: args
                };
                if (definition.output) block.outputTypes = [DataType[definition.output]];
                return block;
            }),
            menus: {
                statistics: {
                    acceptReporters: false,
                    items: ['sum', 'max', 'min', 'avg'].map(value => ({text: message('stat.' + value), value}))
                }
            }
        };
    }
}
export default Extension;
