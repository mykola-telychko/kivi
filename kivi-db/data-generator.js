const fs = require('fs');
const path = require("path");
const config = require('./config.json');

// BUILD DATA GENERATOR FOR FILL KEY-VALUE DB
const COUNTRY_CODE = config.countryCode;
const NAMES = config.telNumbers;
const QTY = config.qtyItems; // max: 3 000 000 // optimal: 500000
const STORAGE = config.pathDB;
// console.log(config);
// node .\drawwork.js READ FROM Canada

function generateRanKit(length) {
    if (length <= 0)  throw new Error("Length must be greater than 0");
  
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length) - 1;
  
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates an array of random strings by concatenating three randomly selected elements
 * from the provided array for each generated string.
 *
 * Each generated string consists of exactly three elements sampled with replacement
 * from the `elements` array and concatenated without any separator. Selection is uniform,
 * so duplicate strings may appear in the result.
 *
 * @param {number} quantity - The number of random strings to generate (integer >= 0).
 * @param {string[]} elements - Array of string elements to sample from; must be non-empty.
 * @returns {string[]} An array of generated strings whose length equals `quantity`.
 *
 * @throws {TypeError} If `quantity` is not a number or `elements` is not an array of strings.
 * @throws {RangeError} If `quantity` is negative or `elements` is an empty array.
 *
 * @example
 * // Possible output: ['abc', 'xyz']
 * genRandNames(2, ['a', 'b', 'c', 'x', 'y', 'z']);
 */
function genRandNames(quantity, elements) {
    const randomStrings = []; const elementsCount = elements.length;
  
    for (let i = 0; i < quantity; i++) {
          let randomString = '';
          for (let j = 0; j < 3; j++) {
            const randomIndex = Math.floor(Math.random() * elementsCount);
            randomString += elements[randomIndex];
          }
          randomStrings.push(randomString);
    } 
    return randomStrings;
}

// build full telephone num 
function genTelNums(quantity) {
    const CODE = Object.values(COUNTRY_CODE);
    let finArr = [];

    for ( let i = 0; i < quantity; i++ ) {
         finArr.push('+' + getRandElFromArray(CODE) + generateRanKit(10));
    }
    return finArr;
}

function generateAndPushUniqueElements(qty, targetArray, spareMilElem) {
      // spareMilElem -> targetArray (Nu el)
      let insufficientNum =  qty - targetArray.length;
      if ( insufficientNum > 0 ) {
          let finArr = draggingElements(spareMilElem, targetArray, insufficientNum);
          return finArr;
      } else { return targetArray; }
}

function insertToDB(database) {
  let validData = true;
  if ( validData ) {
      let txt = database;

      fs.writeFile(STORAGE, txt, {encoding: "utf8", flag: "w", mode: 0o666},
          (err) => {
              if (err) console.log(err);
              else {
                  console.log("The written has the following contents:");
              }
          }
      );
  }
}

// constructor - start 
let peoples = genRandNames(QTY, NAMES); 
let telnum = genTelNums(QTY);

const millionUniqueNames = generateUniqueNamesArray(1000000);
let unames = uniqueNameArray(peoples);
let uNamArr =  generateAndPushUniqueElements(QTY , unames, millionUniqueNames);
  // console.log( appi ); 
let dataForDb =  concatenateArraysAlternately(uNamArr, telnum).join('|');
insertToDB(dataForDb); // write to db
// console.table( buildTable(peoples, telnum) );
// constructor - end 


// HELPERS -- START
// unique from here https://github.com/mykola-telychko/assistant-js
function uniqueNameArray(arr) {
    const uniqueArray = []; const seenValues = {};

    for (const value of arr) {
        if (!seenValues[value]) {
          uniqueArray.push(value); seenValues[value] = true;
        }
    }
    return uniqueArray;
}

function generateRandomName() {
    const length = 8; // name len
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; 
    let name = '';

    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        name += characters.charAt(randomIndex);
    }
    return name;
}

function buildTable(keys, values){
    const tableData = [];
    for (let i = 0; i < Math.max(keys.length, values.length); i++) {
      tableData.push({ Column1: keys[i], Column2: values[i] });
    }
    return tableData;
}

// use for custom hash fn
// add to assistant-js and use in DRG
function generateUniqueNamesArray(count) {
    const uniqueNames = new Set();

    while (uniqueNames.size < count) {
      const name = generateRandomName();
      uniqueNames.add(name);
    }
    return Array.from(uniqueNames);
}

function concatenateArraysAlternately(arr1, arr2) {
    if (arr1.length !== arr2.length) throw new Error('diff arr len');
   
    const result = [];
    for (let i = 0; i < arr1.length; i++) {
      result.push(arr1[i]); result.push(arr2[i]);
    }
    return result;
}

// getting random element from array 
function getRandElFromArray(arr) {
  const randomIndex = Math.floor(Math.random() * arr.length);
  return arr[randomIndex];
}

// draggingElements from arr1 to arr2 - specified qty 
// unique from here https://github.com/mykola-telychko/assistant-js
function draggingElements(sourceArray, targetArray, count) {
    if (!Array.isArray(sourceArray) || !Array.isArray(targetArray) || count < 0) {
      throw new Error('Параметри некоректні');
    }
    const elementsToMove = sourceArray.slice(0, count); // Копіюємо елементи, а не видаляємо їх
    const newTargetArray = [...targetArray, ...elementsToMove]; 
    return newTargetArray;
}
// HELPERS -- END



