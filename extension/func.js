/* MIT. Keep the V1 opcode names and parameter semantics for migration. */
function nameCode(parameter, key) {
    return arg(parameter, key).trim() || '""';
}

// 安全取参数 code，防止参数为空时报错
function arg(parameter, key) {
    if (!parameter) return "";
    let p = parameter[key];
    if (!p || p.code === undefined) return "";
    return String(p.code);
}


class Func {
    createNumList(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::createNum(${nameCode(parameter, "NAME")});\n`;
    }

    initNumList(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::initNum(${nameCode(parameter, "NAME")}, ${arg(parameter, "DATA")}, ${arg(parameter, "SEP")});\n`;
    }

    addNum(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::addNum(${nameCode(parameter, "NAME")}, ${arg(parameter, "VAL")});\n`;
    }

    insertNum(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::insertNum(${nameCode(parameter, "NAME")}, ${arg(parameter, "IDX")}, ${arg(parameter, "VAL")});\n`;
    }

    setNum(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::setNum(${nameCode(parameter, "NAME")}, ${arg(parameter, "IDX")}, ${arg(parameter, "VAL")});\n`;
    }

    getNum(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::getNum(${nameCode(parameter, "NAME")}, ${arg(parameter, "IDX")})`, generator.ORDER_ATOMIC];
    }

    removeValueNum(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::removeValueNum(${nameCode(parameter, "NAME")}, ${arg(parameter, "VAL")});\n`;
    }

    containsNum(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::containsNum(${nameCode(parameter, "NAME")}, ${arg(parameter, "VAL")})`, generator.ORDER_ATOMIC];
    }

    indexOfNum(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::indexOfNum(${nameCode(parameter, "NAME")}, ${arg(parameter, "VAL")})`, generator.ORDER_ATOMIC];
    }

    statNum(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        let st = arg(parameter, "ST").replace(/['"]/g, "").split(".").pop();
        let name = nameCode(parameter, "NAME");
        if (st === "max" || st === "1") return [`ListLib::maxNum(${name})`, generator.ORDER_ATOMIC];
        if (st === "min" || st === "2") return [`ListLib::minNum(${name})`, generator.ORDER_ATOMIC];
        if (st === "avg" || st === "3") return [`ListLib::avgNum(${name})`, generator.ORDER_ATOMIC];
        return [`ListLib::sumNum(${name})`, generator.ORDER_ATOMIC];
    }

    sortNum(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::sortNum(${nameCode(parameter, "NAME")});\n`;
    }

    dumpNum(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::dumpNum(${nameCode(parameter, "NAME")}, ${arg(parameter, "SEP")})`, generator.ORDER_ATOMIC];
    }

    sliceNum(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::sliceNum(${nameCode(parameter, "SRC")}, ${arg(parameter, "A")}, ${arg(parameter, "B")}, ${nameCode(parameter, "DST")});\n`;
    }

    createStrList(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::createStr(${nameCode(parameter, "NAME")});\n`;
    }

    initStrList(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::initStr(${nameCode(parameter, "NAME")}, ${arg(parameter, "DATA")}, ${arg(parameter, "SEP")});\n`;
    }

    addStr(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::addStr(${nameCode(parameter, "NAME")}, ${arg(parameter, "VAL")});\n`;
    }

    insertStr(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::insertStr(${nameCode(parameter, "NAME")}, ${arg(parameter, "IDX")}, ${arg(parameter, "VAL")});\n`;
    }

    setStr(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::setStr(${nameCode(parameter, "NAME")}, ${arg(parameter, "IDX")}, ${arg(parameter, "VAL")});\n`;
    }

    getStr(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::getStr(${nameCode(parameter, "NAME")}, ${arg(parameter, "IDX")})`, generator.ORDER_ATOMIC];
    }

    containsStr(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::containsStr(${nameCode(parameter, "NAME")}, ${arg(parameter, "VAL")})`, generator.ORDER_ATOMIC];
    }

    indexOfStr(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::indexOfStr(${nameCode(parameter, "NAME")}, ${arg(parameter, "VAL")})`, generator.ORDER_ATOMIC];
    }

    joinStr(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::joinStr(${nameCode(parameter, "NAME")}, ${arg(parameter, "SEP")})`, generator.ORDER_ATOMIC];
    }

    sliceStr(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::sliceStr(${nameCode(parameter, "SRC")}, ${arg(parameter, "A")}, ${arg(parameter, "B")}, ${nameCode(parameter, "DST")});\n`;
    }

    listSize(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::size(${nameCode(parameter, "NAME")})`, generator.ORDER_ATOMIC];
    }

    removeAt(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::removeAt(${nameCode(parameter, "NAME")}, ${arg(parameter, "IDX")});\n`;
    }

    popBack(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::popBack(${nameCode(parameter, "NAME")});\n`;
    }

    listClear(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::clear(${nameCode(parameter, "NAME")});\n`;
    }

    copyList(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::copy(${nameCode(parameter, "SRC")}, ${nameCode(parameter, "DST")});\n`;
    }

    dictCreate(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::dictCreate(${nameCode(parameter, "NAME")});\n`;
    }

    initDict(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::initDict(${nameCode(parameter, "NAME")}, ${arg(parameter, "DATA")}, ",", ":");\n`;
    }

    dictSet(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::dictSet(${nameCode(parameter, "NAME")}, ${arg(parameter, "KEY")}, ${arg(parameter, "VAL")});\n`;
    }

    dictGet(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::dictGet(${nameCode(parameter, "NAME")}, ${arg(parameter, "KEY")})`, generator.ORDER_ATOMIC];
    }

    dictHas(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::dictHas(${nameCode(parameter, "NAME")}, ${arg(parameter, "KEY")})`, generator.ORDER_ATOMIC];
    }

    dictRemove(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::dictRemove(${nameCode(parameter, "NAME")}, ${arg(parameter, "KEY")});\n`;
    }

    dictSize(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::dictSize(${nameCode(parameter, "NAME")})`, generator.ORDER_ATOMIC];
    }

    dictKeys(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::dictKeys(${nameCode(parameter, "NAME")}, ${arg(parameter, "SEP")})`, generator.ORDER_ATOMIC];
    }

    dictClear(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::dictClear(${nameCode(parameter, "NAME")});\n`;
    }

    destroyList(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::destroy(${nameCode(parameter, "NAME")});\n`;
    }

    destroyDict(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::dictDestroy(${nameCode(parameter, "NAME")});\n`;
    }

    lastError(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::lastError()`, generator.ORDER_ATOMIC];
    }

    lastErrorText(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return [`ListLib::lastErrorText()`, generator.ORDER_ATOMIC];
    }

    resetError(generator, block, parameter) {
        generator.addInclude('listlib', '#include <listlib.h>');
        return `ListLib::resetError();\n`;
    }
}

export default Func;
