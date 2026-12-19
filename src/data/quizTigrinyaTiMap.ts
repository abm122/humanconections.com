/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TigrinyaQuizTranslationEntry {
  question: string;
  optionsByNb: Record<string, string>;
  wordplayJoke: string;
  hostAnswerNote: string;
}

export const TIGRINYA_KIDS_TI_MAP: Record<string, TigrinyaQuizTranslationEntry> = {
  "tk-fidel-01": {
    "question": "ነቲ ስ ዝብልን ሽ ዝብልን ፊደላት ኣወዳድር። እቲ ኣብ ላዕሊ ዘሎ ምልክት ነቲ ድምጺ ብኸመይ ይቕየሮ?",
    "optionsByNb": {
      "ስ har vanlig «s»-lyd, mens ሽ får «sj»-lyd": "ስ ናይ ልሙድ «ስ» ድምጺ ኣለዎ፣ ሽ ድማ ናይ «ሽ» ድምጺ ይረክብ",
      "ስ er en vokal, mens ሽ er alltid stille": "ስ ድምጺ ዘይብሉ አሎ፣ ሽ ግና ኩሉ ግዜ ስቕ ይብል",
      "De uttales helt likt i alle ord": "ኣብ ኩሉ ቃላት ብማዕረ ይጽዋዕ",
      "ስ har «k»-lyd, mens ሽ har «m»-lyd": "ስ ናይ «ክ» ድምጺ ኣለዎ፣ ሽ ድማ ናይ «ም» ድምጺ ኣለዎ"
    },
    "wordplayJoke": "መዘናግዒ ሓሳብ፡ ሽ ኣብ ላዕ ልዕሉ ቆብዕ ኣለዎ ከምቲ ኣጻብዕካ ኣብ ኣፍካ ገይርካ «ሽሽ!» እንብሎ!",
    "hostAnswerNote": "፡ ሀ) ስ ናይ ልሙድ «ስ» ድምጺ ኣለዎ፣ ሽ ድማ ናይ «ሽ» ድምጺ ይረክብ።"
  },
  "tk-fidel-02": {
    "question": "ካብዚኦም ኣርባዕተ ፊደላት ኣየናይ እዩ ብድምጺ «ሽ» ዝጽዋዕ?",
    "optionsByNb": {
      "ስ": "ስ",
      "ሽ": "ሽ",
      "ብ": "ብ",
      "ም": "ም"
    },
    "wordplayJoke": "እቲ ንእሽቶ ጻዕዳ ኣብ ላዕሊ ሽ ናብ «ሽ» ይቕይሮ!",
    "hostAnswerNote": "፡ ለ) ሽ ብድምጺ «ሽ» ይጽዋዕ።"
  },
  "tk-fidel-03": {
    "question": "ኣብዚ ሰረዝ እዚ ኣብ መበል 4 ቦታ ኣየናይ ፊደል ይጎድሎ?",
    "optionsByNb": {
      "ቡ": "ቡ",
      "ቢ": "ቢ",
      "ባ": "ባ",
      "ቦ": "ቦ"
    },
    "wordplayJoke": "እቲ ሰረዝ በ ፣ ቡ ፣ ቢ ፣ ባ ፣ ቤ ፣ ብ ፣ ቦ ይኸይድ፣ መበል 4 ቅርጺ ባ ብሓደ እግሪ ጸኒዑ «ባ» ይብል!",
    "hostAnswerNote": "፡ ሐ) ባ መበል 4 ቅርጺ ናይ በ እዩ ከምኡ ድማ «ባ» ተባሂሉ ይጽዋዕ።"
  },
  "tk-fidel-04": {
    "question": "ነታ ም ምሉእ ስድራቤት ርአ። ካብዚኦም ኣየናይ እዩ «ሚ» ተባሂሉ ዝጽዋዕ?",
    "optionsByNb": {
      "ሙ": "ሙ",
      "ሚ": "ሚ",
      "ማ": "ማ",
      "ሞ": "ሞ"
    },
    "wordplayJoke": "መበል 3ይ ቅርጺ ኣብ ፊደል ኣብ ታሕተዎት የማነ ሸነኽ ንእሽቶ እግሪ ኣለዎ እቲ ድምጺ «ኢ» ዝህብ፡ ሚ = ሚ!",
    "hostAnswerNote": "፡ ለ) ሚ መበል 3ይ ቅርጺ እዩ ከምኡ ድማ «ሚ» ተባሂሉ ይጽዋዕ።"
  },
  "tk-fidel-05": {
    "question": "እቲ ንእሽቶ ጠምዘዝ ኣብ ልዕሊ ቐ እንተ ኣወዳዲርካዮ ምስ ቀ እንታይ የርኢ?",
    "optionsByNb": {
      "ቐ får en mykere, luftig «kh/gh»-lyd fra halsen": "ቐ ልስልስ ዝበለ ካብ ጉርዔ ዝወጽእ «ካ/ጋ» ድምጺ ኣለዎ",
      "ቐ betyr at bokstaven ikke skal uttales": "ቐ እቲ ፊደል ከም ዘይጽዋዕ የርኢ",
      "ቐ gjør bokstaven til et tall": "ቐ ነቲ ፊደል ናብ ቁጽሪ ይቕየሮ",
      "De har akkurat samme uttale i tigrinja": "ኣብ ትግርኛ ንሳቶም ሓደ ዓይነት ኣጸዋውራ ኣለዎም"
    },
    "wordplayJoke": "እቲ ሰረዝ ኣብ ልዕሊ ቐ ልስልስ ዝበለ ድምጺ የርኢ ከም ኣብ ቃላት ቐዳም ከምኡውን የቐንየለይ!",
    "hostAnswerNote": "፡ ሀ) ቐ ልስልስ ዝበለ ኣጸዋውራ ካብቲ ጽኑዕ ቀ ኣለዎ።"
  },
  "tk-fidel-06": {
    "question": "ከ ምስ ኸ ኣብ ትግርኛ ብኸመይ እዩ ፍሉይ ድምጺ ዘለዎ?",
    "optionsByNb": {
      "ከ er hard «k», mens ኸ får en myk «kh/h»-lyd": "ከ ጽኑዕ «ክ» እዩ፣ ኸ ድማ ልስልስ ዝበለ «ካ/ሀ» ድምጺ ኣለዎ",
      "ከ uttales alltid «sa», mens ኸ uttales «pa»": "ከ ኩሉ ግዜ «ሰ» እዩ፣ ኸ ድማ «ፐ» ይብል",
      "Begge gir lyd som bokstaven T": "ክልቲኦም ከም ቲ ፊደል ድምጺ ይህቡ",
      "ኸ brukes bare som punktum": "ኸ ን ነጥቢ ጥራይ እዩ ዝውዕል"
    },
    "wordplayJoke": "ብዛዕባ ከ (ከረን) ምስ ኸ ሓስብ - ምልክት ኣብ ላዕሊ ነቲ ኽ ድምጺ ናብ ልስልስ የብሎ!",
    "hostAnswerNote": "፡ ሀ) ከ = ጽኑዕ ክ፣ ኸ = ልስልስ ዝበለ ኽ/ሀ ድምጺ።"
  },
  "tk-fidel-07": {
    "question": "ካብዚኦም ኣርባዕተ ምልክታት ፊደል ኣየናይ እዩ በረኻ ዝዀነ «ትስ» ድምጺ ዘለዎ?",
    "optionsByNb": {
      "ሰ": "ሰ",
      "ጸ": "ጸ",
      "መ": "መ",
      "በ": "በ"
    },
    "wordplayJoke": "ጸ / ጽ ንጡፍ ዝዀነ «ትስ» ድምጺ ይህብ - ከም ኣብ ጸሓይ (ጸሓይ) ከምኡውን ጽቡቕ (ጽቡቕ)!",
    "hostAnswerNote": "፡ ለ) ጸ ንጡፍ ዝዀነ «ትስ» ድምጺ ኣለዎ።"
  },
  "tk-fidel-08": {
    "question": "ነቲ ሓ ፊደል ርአ። ካብዚኦም ኣየናይ እዩ ቀዳማይ ቅርጺ (መሰረታዊ ቅርጺ) ናይቲ ስድራቤት?",
    "optionsByNb": {
      "ሀ": "ሀ",
      "ሐ": "ሐ",
      "ኀ": "ኀ",
      "ለ": "ለ"
    },
    "wordplayJoke": "ሐ ናብ ሓ ይቕየር ኣብ መበል 4 ቅርጺ - ከምኡውን ኣብ ቃል ሓጎስ (ደስታ) ይጥቀመሉ!",
    "hostAnswerNote": "፡ ለ) ሐ መሰረታዊ ቅርጺ ናይ ሓ እዩ።"
  },
  "tk-fidel-09": {
    "question": "ኣብ መንጎ ተ ምስ ጠ እንታይ ፍልልይ ኣሎ?",
    "optionsByNb": {
      "ተ er vanlig lett T, mens ጠ er en kraftig og spretten T-lyd": "ተ ልሙድ ቀሊል ት እዩ፣ ጠ ግና ሓያልን ንጡፍን ናይ ት ድምጺ ኣለዎ",
      "ተ uttales som L og ጠ som S": "ተ ከም ል ዝጽዋዕ ጠ ድማ ከም ስ",
      "Det er bare skrifttypen som er ulik": "እቲ ቅርጺ ጥራይ እዩ ዘይመሳሰል",
      "ጠ er helt stum og sies aldri høyt": "ጠ ብጹም ድምጺ ዘይብሉ እዩ ካብ ፈጺሙ ኣይዝረብን"
    },
    "wordplayJoke": "ጠ (ከም ጣይታ = እንጀራ) እንትዛረቦ ፍሉይ ወጋሕታ/ሕቘ ኣለዎ!",
    "hostAnswerNote": "፡ ሀ) ተ ልሙድ ት እዩ፣ ጠ ድማ ሓያል ት እዩ።"
  },
  "tk-fidel-10": {
    "question": "ካብዚኦም ኣየናይ ፊደል እዩ ሓያል፣ ንጡፍ ዝዀነ «ትሽ» ድምጺ ዘለዎ (ከም ኣብ ቃል ጨው)?",
    "optionsByNb": {
      "ቸ": "ቸ",
      "ጨ": "ጨ",
      "ለ": "ለ",
      "ነ": "ነ"
    },
    "wordplayJoke": "ጨ ንእሽቶ ጨረር ኣብ ታሕተዎት ኣለዎ ኣብ ቃል ጨው (ጨው) ይጥቀመሉ!",
    "hostAnswerNote": "፡ ለ) ጨ ሓያል ዝዀነ «ትሽ» ድምጺ ይህብ።"
  },
  "tk-fidel-11": {
    "question": "ካብዚ ሰደፍ ለ፣ ሉ፣ ሊ፣ ላ፣ ሌ፣ ል፣ ሎ ናይ መወዳእታ ፊደል ርአ። ሎ ብኸመይ ይንበብ?",
    "optionsByNb": {
      "la": "ላ",
      "li": "ሊ",
      "lo": "ሎ",
      "lu": "ሉ"
    },
    "wordplayJoke": "መበል ዎ ቐንዲ ቅርጺ ኩሉ ግዜ ኦ ድምጺ ይህብ፣ ሎ = ሎ!",
    "hostAnswerNote": "፣ ሎ መበል ዎ ቅርጺ ኰይኑ ሎ ይንበብ።"
  },
  "tk-fidel-12": {
    "question": "ካብዚ ሰደፍ ሰ፣ ሱ፣ ሲ፣ ሳ፣ ሴ፣ ስ፣ ሶ፣ ኣየናይ ፊደል እዩ ሱ ኢሉ ዚንበብ?",
    "optionsByNb": {
      "ሰ": "ሰ",
      "ሱ": "ሱ",
      "ሲ": "ሲ",
      "ሶ": "ሶ"
    },
    "wordplayJoke": "ካልኣይ ቅርጺ ኣብ የማናይ ሸነኽ ማእከል ንእሽቶ ኢድ ኣለዎ እሞ ኡ ይብል፣ ሱ = ሱ!",
    "hostAnswerNote": "፣ ሱ ሱ ኢሉ ይንበብ።"
  },
  "tk-fidel-13": {
    "question": "ትግርኛ ብዝጽሓፈሉ ስርዓተ ጽሕፈት ምንታይ ይበሃል?",
    "optionsByNb": {
      "Fidel / Ge’ez": "ፊደል / ግዕዝ",
      "Runer": "ሩነር",
      "Hieroglyfer": "ሂሮግሊፍ",
      "Morse-alfabetet": "ሞርስ-ፊደል"
    },
    "wordplayJoke": "ፊደል ወይ ግዕዝ ካብ ዓለምና ካብቶም ኣዝዮም ኣረገውቲ ስርዓተ ጽሕፈታት ሓደ እዩ!",
    "hostAnswerNote": "፣ ፊደል / ግዕዝ።"
  },
  "tk-fidel-14": {
    "question": "ኣብ ፊደል ዳርጋ ነፍሲ ወከፍ ቀንዲ ፊደል ክንደይ ናይ ድምጺ ቅርጽታት ኣለዎ?",
    "optionsByNb": {
      "3 former": "3 ቅርጽታት",
      "5 former": "5 ቅርጽታት",
      "7 former": "7 ቅርጽታት",
      "12 former": "12 ቅርጽታት"
    },
    "wordplayJoke": "ነፍሲ ወከፍ ፊደል 7 ቅርጽታት ኣለዎ፡ ግእዝ፣ ካዕብ፣ ሳልስ፣ ራብዕ፣ ሓምስ፣ ሳድስ፣ ሳብዕ!",
    "hostAnswerNote": "፡ 7 ቅርጽታት ንነፍሲ ወከፍ ቀንዲ ፊደል።"
  },
  "tk-fidel-15": {
    "question": "ሓድሕዶም ይመሳሰሉ እዮም፣ ግና ድምጾም ይፈላለ እዩ! ናብ የማናይ ሸነኽ ዘሎ ፊደል ጀ ኣየናይ ድምጺ ይህብ?",
    "optionsByNb": {
      "D-lyd (de)": "ደ ድምጺ (ደ)",
      "DJ/J-lyd (je)": "ጀ/የ ድምጺ (ጀ)",
      "M-lyd (me)": "መ ድምጺ (መ)",
      "K-lyd (ke)": "ከ ድምጺ (ከ)"
    },
    "wordplayJoke": "ጀ ኣብ ልዕሊኡ ንእሽቶ ቆብዕ ኣለዎ እሞ ኣብ ጀበና ዘሎ ጀ ድምጺ ይፈጥር!",
    "hostAnswerNote": "፣ ጀ ጀ ኢሉ ይንበብ።"
  },
  "tk-fidel-16": {
    "question": "በ ተወሳኺ ምልክት ኣብ ልዕሊኡ ምስ ተዋህቦ ናብ ቨ ክልወጥከሎ እንታይ ይኸውን?",
    "optionsByNb": {
      "B blir til V (ve)": "በ ናብ ቨ ይልወጥ (ቨ)",
      "B blir til P (pe)": "በ ናብ ፐ ይልወጥ (ፐ)",
      "B blir til R (re)": "በ ናብ ረ ይልወጥ (ረ)",
      "Lyden blir akkurat den samme": "ድምጺ ከም ዘለዎ ይቕጽል"
    },
    "wordplayJoke": "ኣብ ልዕሊ በ ዘሎ ምልክት ን በ ናብ ቨ ይልወጦ፣ ቨ = ቨ!",
    "hostAnswerNote": "፣ ቨ ቨ ኢሉ ይንበብ።"
  },
  "tk-fidel-17": {
    "question": "ካብቶም ኣርባዕተ ፊደላት ካ፣ ሳ፣ ማ፣ ሎ ብሓደ ዓይነት ድምጺ ይውድኡ። ኣየናይ እዩ ዘይሰማማዕ?",
    "optionsByNb": {
      "ካ": "ካ",
      "ሳ": "ሳ",
      "ማ": "ማ",
      "ሎ": "ሎ"
    },
    "wordplayJoke": "ካ፣ ሳ፣ ማ ብ ኣ ይውድኡ፣ ሎ ግና መበል ዎ ቅርጺ ኰይኑ ብ ኦ ይውዳእ!",
    "hostAnswerNote": "፣ ሎ ብ ኦ ይውዳእ፣ እቶም ካልኦት ድማ ብ ኣ።"
  },
  "tk-fidel-18": {
    "question": "ነ ቀሊል ን ድምጺ ይህብ። ኘ ምልክት ኣብ ልዕሊኡ ምስ ተዋህቦ ኣየናይ ድምጺ ይረክብ?",
    "optionsByNb": {
      "«Nj»-lyd (som brukes på slutten av ትግርኛ)": "ኝ ድምጺ (ከም ኣብ ትግርኛ መወዳእታ ዘሎ)",
      "«B»-lyd som i በ": "በ ድምጺ ከም በ",
      "«R»-lyd som i ረ": "ረ ድምጺ ከም ረ",
      "«O»-lyd uten konsonant": "ኦ ድምጺ ብዘይ መቐጸልታ"
    },
    "wordplayJoke": "ኣብ ትግርኛ መወዳእታ ዘሎ ምልክት ኛ እዩ፣ ልክዕ ኝ-ኣ!",
    "hostAnswerNote": "፣ ኘ ኝ ድምጺ ይህብ።"
  },
  "tk-listen-01": {
    "question": "ድምጺ ብምስማዕ ተጠንቀቕ! ካብዚኦም ኣየናይ ፊደል እዩ ዝንበብ ዘሎ?",
    "optionsByNb": {
      "ስ": "ስ",
      "ሽ": "ሽ",
      "ም": "ም",
      "ል": "ል"
    },
    "wordplayJoke": "ቅኑዕ እዩ! ሽ/ሺ ድምጺ ናይ ሽ እዩ!",
    "hostAnswerNote": "፣ ሽ (ሽ)።"
  },
  "tk-listen-02": {
    "question": "ኣነባብራ ብጽቡቕ ስማዕ! ሕጂ ኣየናይ የሰማዕካለካ?",
    "optionsByNb": {
      "ስ": "ስ",
      "ሽ": "ሽ",
      "ቸ": "ቸ",
      "በ": "በ"
    },
    "wordplayJoke": "ጽቡቕ ጌርካ ሰሚዕካ! ብዘይ ቆብዕ ናይ ልዕሊኡ ንጹህ ስ ይኸውን ስ!",
    "hostAnswerNote": "፣ ስ (ስ ድምጺ)።"
  },
  "tk-listen-03": {
    "question": "ነቲ ናይ ትግርኛ ቃል ስምዑ። እዚ ቃል እዚ ብኖርወይኛ እንታይ ማለት እዩ?",
    "optionsByNb": {
      "Måne": "ወርሒ",
      "Sol": "ጸሓይ",
      "Vann": "ማይ",
      "Hus": "ገዛ"
    },
    "wordplayJoke": "ጸሓይ ማለት ጸሓይ ማለት እዩ።",
    "hostAnswerNote": "፡ ለ) ጸሓይ።"
  },
  "tk-listen-04": {
    "question": "ነቲ ዝስምዕ ሰላምታ ስምዑ። እንታይ ማለት እዩ?",
    "optionsByNb": {
      "Hei / Fred": "ሰላም",
      "Tusen takk": "የቐንየለይ",
      "God natt": "ሕዱር",
      "Skole": "ቤት ትምህርቲ"
    },
    "wordplayJoke": "ሰላም ማለት ሰላም ወይ ሰላምታ ማለት እዩ።",
    "hostAnswerNote": "፡ ሀ) ሰላም።"
  },
  "tk-listen-05": {
    "question": "ነቲ ዝንበብ ፊደል ስምዑ። ኣየናይ ቅርጺ ናይ በ ትሰምዑ ኣለኹም?",
    "optionsByNb": {
      "በ": "በ",
      "ቡ": "ቡ",
      "ቢ": "ቢ",
      "ባ": "ባ"
    },
    "wordplayJoke": "ቡ ካልኣይ ቅርጺ ናይ በ እዩ።",
    "hostAnswerNote": "፡ ለ) ቡ።"
  },
  "tk-listen-06": {
    "question": "ነቲ ዝስምዕ ሓጺር ቃል ስምዑ። ብኖርወይኛ እንታይ ማለት እዩ?",
    "optionsByNb": {
      "Brød": "ባኒ",
      "Vann": "ማይ",
      "Bok": "መጽሓፍ",
      "Himmel": "ሰማይ"
    },
    "wordplayJoke": "ማይ ማለት ማይ ማለት እዩ።",
    "hostAnswerNote": "፡ ለ) ማይ።"
  },
  "tk-listen-07": {
    "question": "ነቲ ዝበሃል ዘሎ ቃል ስምዑ። ኣየናይ ኣጸሓሕፋ ፊደል እዩ ቅኑዕ?",
    "optionsByNb": {
      "ጽቡቕ": "ጽቡቕ",
      "ስቡክ": "ስቡክ",
      "ሽቡቕ": "ሽቡቕ",
      "ትቡቕ": "ትቡቕ"
    },
    "wordplayJoke": "ጽቡቕ ማለት ጽቡቕ ወይ ጽቡቕ ማለት እዩ።",
    "hostAnswerNote": "፡ ሀ) ጽቡቕ።"
  },
  "tk-listen-08": {
    "question": "ነቲ ዝበሃል ዘሎ ስም ከተማ ስምዑ። ኣየነይቲ ከተማ ኤርትራ ትሰምዑ ኣለኹም?",
    "optionsByNb": {
      "Massawa": "ምጽዋዕ",
      "Asmara": "ኣስመራ",
      "Keren": "ከረን",
      "Assab": "ዓሰብ"
    },
    "wordplayJoke": "ኣስመራ ርእሰ ከተማ ኤርትራ እያ።",
    "hostAnswerNote": "፡ ለ) ኣስመራ።"
  },
  "tk-listen-09": {
    "question": "ነቲ ናይ ትግርኛ ቃል ስምዑ። እዚ ቃል እዚ ብኖርወይኛ እንታይ ማለት እዩ?",
    "optionsByNb": {
      "Hus": "ገዛ",
      "Skole": "ቤት ትምህርቲ",
      "Tre": "ኦም",
      "Bok": "መጽሓፍ"
    },
    "wordplayJoke": "ገዛ ማለት ገዛ ማለት እዩ።",
    "hostAnswerNote": "፡ ሀ) ገዛ።"
  },
  "tk-listen-10": {
    "question": "ነቲ ዝስምዕ ቃል ጽቡቕ ጌርኩም ስምዑ። ብኖርወይኛ እንታይ ማለት እዩ?",
    "optionsByNb": {
      "Bok": "መጽሓፍ",
      "Hus": "ገዛ",
      "Stjerne": "ኮኾብ",
      "Kaffe": "ቡን"
    },
    "wordplayJoke": "መጽሓፍ ማለት መጽሓፍ ማለት እዩ።",
    "hostAnswerNote": "፡ ሀ) መጽሓፍ።"
  },
  "tk-listen-11": {
    "question": "ነቲ ብትግርኛ ዝቑጸር ስምዑ። ኣየኖት ቁጽርታት ይንበቡ ኣለዉ?",
    "optionsByNb": {
      "1 · 2 · 3": "1 ፣ 2 ፣ 3",
      "4 · 5 · 6": "4 ፣ 5 ፣ 6",
      "7 · 8 · 9": "7 ፣ 8 ፣ 9",
      "10 · 20 · 30": "10 ፣ 20 ፣ 30"
    },
    "wordplayJoke": "ሓደ (1)፣ ክልተ (2)፣ ሰለስተ (3)።",
    "hostAnswerNote": "፡ ሀ) 1 ፣ 2 ፣ 3 (ሓደ ክልተ ሰለስተ)።"
  },
  "tk-listen-12": {
    "question": "ነቲ ናይ ፊደል ድምጺ ስምዑ። ካብዚኦም ፊደላት ኣየናይ ትሰምዑ ኣለኹም?",
    "optionsByNb": {
      "ለ": "ለ",
      "ሉ": "ሉ",
      "ላ": "ላ",
      "ሎ": "ሎ"
    },
    "wordplayJoke": "ላ ራብዓይ ቅርጺ ኮይኑ ኩሉ ግዜ ንጹር ድምጺ ኣ ኣለዎ።",
    "hostAnswerNote": "፡ ሐ) ላ።"
  },
  "tk-listen-13": {
    "question": "ነቲ ድምጺ ስማዕ፣ ካብዚኦም ኣርባዕተ ፊደላት ነየናይ ኢኻ ሕጂ ሰሚዕካዮ?",
    "optionsByNb": {
      "ባ": "ባ",
      "ቢ": "ቢ",
      "ቦ": "ቦ",
      "በ": "በ"
    },
    "wordplayJoke": "ቦ = ቦ! እቲ ክብ ኣብ ላዕሊ 7ይ ቅርጺ (ኦ) የርኢ።",
    "hostAnswerNote": "፡ ሐ) ቦ።"
  },
  "tk-listen-14": {
    "question": "ነቲ ዝስምዕ ዘሎ ቃል ስምዓዮ! ብኖርወይኛ እንታይ ማለት እዩ?",
    "optionsByNb": {
      "Stjerne": "ስተርነ",
      "Måne / måned": "ሞነ ፣ ሞነድ",
      "Fjell": "ፊየል",
      "Skole": "ስኩለ"
    },
    "wordplayJoke": "ወርሒ ማለት ኣብ ሰማይ ዘላ ወርሒን ኣብ ዓመት ዘሎ ወርሒን ማለት እዩ!",
    "hostAnswerNote": "፡ ሞነ ፣ ሞነድ ወርሒ።"
  },
  "tk-listen-15": {
    "question": "ነዚ ትሕትና ዘርኢ ናይ ትግርኛ ቃል ስማዕ! እንታይ ማለት እዩ?",
    "optionsByNb": {
      "Tusen takk!": "የቐንየለይ!",
      "God natt": "ጽቡቕ ለይቲ",
      "Ha det bra": "ደሓን ኩን",
      "Unnskyld": "ይቕረታ"
    },
    "wordplayJoke": "የቐንየለይ ማለት «Takk / Tusen takk» ማለት እዩ!",
    "hostAnswerNote": "፡ ሀ) የቐንየለይ!።"
  },
  "tk-listen-16": {
    "question": "እቲ ዝጻወት ዘሎ ቃል ስማዕ! ምስ ድምጺ ዝሰማማዕ ኣጻጽፋ ፊደል ኣየናይ እዩ?",
    "optionsByNb": {
      "ሓጎስ": "ሓጎስ",
      "ሓጎሽ": "ሓጎሽ",
      "ካጎስ": "ካጎስ",
      "ሓቦስ": "ሓቦስ"
    },
    "wordplayJoke": "ሓጎስ ብእኩብ ስ ይዛዘም እምበር ብ ሽ ኣይኮነን - ትርጉሙ ድማ ሓጐስ ማለት እዩ!",
    "hostAnswerNote": "፡ ሀ) ሓጎስ።"
  },
  "tk-listen-17": {
    "question": "ብትግርኛ ዝተነበበ ቑጽሪ ስማዕ! ኣየናይ ቑጽሪ እዩ?",
    "optionsByNb": {
      "2": "2",
      "5": "5",
      "7": "7",
      "10": "10"
    },
    "wordplayJoke": "ሸውዓተ (shew-ate) = 7!",
    "hostAnswerNote": "፡ ሐ) 7 (ሸውዓተ)።"
  },
  "tk-listen-18": {
    "question": "እቲ ናይ እንስሳ ቃል ስማዕ! ኣየናይ እንስሳ ኢኻ ትሰምዕ ዘለኻ?",
    "optionsByNb": {
      "Fisk": "ዓሳ",
      "Løve": "ኣንበሳ",
      "Hund": "ከልቢ",
      "Ulv": "ተዅላ"
    },
    "wordplayJoke": "ዓሳ (asa) = Fisk!",
    "hostAnswerNote": "፡ ሀ) ዓሳ።"
  },
  "tk-listen-19": {
    "question": "ነቲ ናይ ትግርኛ ቃል ስማዕ! ሕጂ ኣየናይ እንስሳ ኢኻ ትሰምዕ ዘለኻ?",
    "optionsByNb": {
      "Løve": "ኣንበሳ",
      "Hund": "ከልቢ",
      "Ulv": "ተዅላ",
      "Katt": "ድሙ"
    },
    "wordplayJoke": "ኣንበሳ (Anbesa) Løve ማለት እዩ!",
    "hostAnswerNote": "፡ ሀ) ኣንበሳ።"
  },
  "tk-listen-20": {
    "question": "ብዕሙቕ ዝበለ ተዓዘብ! ኣብ ትግርኛ ኣየናይ እንስሳ እዩ ዝጥቀስ ዘሎ?",
    "optionsByNb": {
      "Løve": "ኣንበሳ",
      "Hund": "ከልቢ",
      "Ulv": "ተዅላ",
      "Kamel": "ገመል"
    },
    "wordplayJoke": "ከልቢ (Kelbi) Hund ማለት እዩ!",
    "hostAnswerNote": "፡ ለ) ከልቢ።"
  },
  "tk-listen-21": {
    "question": "እቲ ናይ እንስሳ ቃል ብትግርኛ ስማዕ! ኣየናይ ሃፍዋይ እንስሳ ኢኻ ትሰምዕ ዘለኻ?",
    "optionsByNb": {
      "Ulv": "ተዅላ",
      "Hund": "ከልቢ",
      "Fisk": "ዓሳ",
      "Løve": "ኣንበሳ"
    },
    "wordplayJoke": "ተዅላ (Tekhwila) Ulv ማለት እዩ!",
    "hostAnswerNote": "፡ ሀ) ተዅላ።"
  },
  "tk-listen-22": {
    "question": "ነቲ ናይ ትግርኛ ቃል ስማዕ! እዚ ቃል እዚ ብኖርወጂኛ እንታይ ማለት እዩ?",
    "optionsByNb": {
      "Sol": "ጸሓይ",
      "Måne": "ወርሒ",
      "Stjerne": "ኮኾብ",
      "Sky": "ደበና"
    },
    "wordplayJoke": "ኮኾብ (Kokhob) Stjerne ማለት እዩ!",
    "hostAnswerNote": "፡ ሐ) ኮኾብ።"
  },
  "tk-listen-23": {
    "question": "ቃል ስማዕ! ብትግርኛ እንታይ ፍሉጥ ነገር እዩ ተባሂሉ ዘሎ?",
    "optionsByNb": {
      "Kaffekanne": "ጀበና",
      "Flatbrød": "ገንፎ",
      "Bok": "መጽሓፍ",
      "Vann": "ማይ"
    },
    "wordplayJoke": "ጀበና ናይ ኤርትራ ባህላዊ መስተ ማፈላሊ እዩ!",
    "hostAnswerNote": "፡ ጀበና"
  },
  "tk-listen-24": {
    "question": "ቃላት ስማዕ! ሕጂ ካብ ኤርትራ ዝፍለጥ እንስሳ ኣየናይ ኢኻ ትሰምዕ ዘለኻ?",
    "optionsByNb": {
      "Kamel": "ገመል",
      "Løve": "ላይ",
      "Hund": "ከልቢ",
      "Ulv": "ተኹላ"
    },
    "wordplayJoke": "ገመል ማለት Kamel እዩ!",
    "hostAnswerNote": "፡ ገመል."
  },
  "tk-synant-01": {
    "question": "ዓቢ ንዝብል ቃል ስማዕ። ካብቶም ናይ መልሲ ኣማራጺታት ኣብ ትግርኛ እንታይ እዩ መጻረርቱ?",
    "optionsByNb": {
      "ንእሽቶ": "ንእሽቶ",
      "ጽቡቕ": "ጽቡቕ",
      "ብዙሕ": "ብዙሕ",
      "ሙቐት": "ሙቐት"
    },
    "wordplayJoke": "ዓቢ ምስ ንእሽቶ ይጻረር!",
    "hostAnswerNote": "፡ ንእሽቶ ማለት ንኡስ ወይ ዝኣንፈተ ንእሽቶ ማለት እዩ።"
  },
  "tk-synant-02": {
    "question": "ሓጎስ ማለት «ሓጐስ» ማለት እዩ። ንኣማራጺታት ብምስማዕ ነቲ ቃላዊ ተጻረርቲ ትርጉም ዘለዎ ቓል ምረጽ!",
    "optionsByNb": {
      "ፍቕሪ": "ፍቕሪ",
      "ሓዘን": "ሓዘን",
      "ሰላም": "ሰላም",
      "ብርሃን": "ብርሃን"
    },
    "wordplayJoke": "ሓጐስ ንሓዘን ይጻረሮ!",
    "hostAnswerNote": "፡ ሓዘን ማለት ሓዘንን ጭንቀትን ማለት እዩ።"
  },
  "tk-synant-03": {
    "question": "ናይ ትግርኛ ቃል ካብዞም ዝስዕቡ ኣየናይ እዩ ምስ ጽቡቕ ማዕረ ትርጉም ዘለዎ (ተመሳሳሊ ቃል)?",
    "optionsByNb": {
      "ሕማቕ": "ሕማቕ",
      "ምልኩዕ": "ምልኩዕ",
      "ጸልማት": "ጸልማት",
      "ዝሑል": "ዝሑል"
    },
    "wordplayJoke": "ጽቡቅ ምስ ምልኩዕ ተመሳሳሊ ትርጉም ኣለዎ፣ ሕማቕ ግን ግጉይ እዩ።",
    "hostAnswerNote": "፡ ምልኩዕ ምስ ጽቡቅ ማዕረ ዝዀነ ሰናይ ትርጉም ኣለዎ።"
  },
  "tk-synant-04": {
    "question": "ብርሃን ማለት «ብርሃን» ማለት እዩ። ናይዚ ተጻራሪ ቃል ብትግርኛ እንታይ እዩ? ኣጽሚእካ ምረጽ!",
    "optionsByNb": {
      "ጸሓይ": "ጸሓይ",
      "ጸልማት": "ጸልማት",
      "ማይ": "ማይ",
      "ወርሒ": "ወርሒ"
    },
    "wordplayJoke": "ብርሃን ን ጸልማት ይቃረን!",
    "hostAnswerNote": "፡ ጸልማት ጸልማት ማለት እዩ።"
  },
  "tk-synant-05": {
    "question": "ቀልጢፉ ማለት «ብቕልጡፍ» ማለት እዩ። መጻረዩ ቃል («ቀስ ብዝሒ») ዝኾነ ሰብ እንታይ ይብል?",
    "optionsByNb": {
      "ቀስ": "ቀስ",
      "ሓድሽ": "ሓድሽ",
      "ላዕሊ": "ላዕሊ",
      "ብዙሕ": "ብዙሕ"
    },
    "wordplayJoke": "ቀልጢፉ ምስ ቀስ ይዛመድ!",
    "hostAnswerNote": "፡ ቀስ ብምባል ቀስ ንምባል ይጥቀም።"
  },
  "tk-synant-06": {
    "question": "ሙቐት ማለት ውዑይ ማለት እዩ። ነቶም ኣርባዕተ ቃላት ኣስማዕ እሞ ኣንጻር ቃሉ ርኸብ!",
    "optionsByNb": {
      "ዝሑል": "ዝሑል",
      "ብርሃን": "ብርሃን",
      "ሓድሽ": "ሓድሽ",
      "ዓቢ": "ዓቢ"
    },
    "wordplayJoke": "ሙቐት ን ኣንጻሩ ዝሑል እዩ!",
    "hostAnswerNote": "፡ ዝሑል ማለት ዝሑል ማለት እዩ።"
  },
  "tk-synant-07": {
    "question": "ብዙሕ ማለት «ብዙሕ» ማለት እዩ። እንታይ ናይ ትግርኛ ቃል እዩ ድማ ነቲ ኣንጻር («ውሑድ / ውሕዳን») ዝገልጽ?",
    "optionsByNb": {
      "ውሑድ": "ውሑድ",
      "ዓቢ": "ዓቢ",
      "ጽቡቕ": "ጽቡቕ",
      "ንግሆ": "ንግሆ"
    },
    "wordplayJoke": "ብዙሕ ↔ ውሑድ (ውሑድ ማለት ውሕድ/ውሕዳን ማለት እዩ)!",
    "hostAnswerNote": "፡ ሀ) ውሑድ ማለት ውሑድ/ውሕዳን ማለት እዩ።"
  },
  "tk-synant-08": {
    "question": "ንግሆ ማለት «ንግሆ/ንጉሆ» ማለት እዩ። እንታይ ግዜ እዩ ነቲ ኣንጻር («ምሸት») ዝገልጽ?",
    "optionsByNb": {
      "ምሸት": "ምሸት",
      "ቀትሪ": "ቀትሪ",
      "ኣረጊት": "ኣረጊት",
      "ታሕቲ": "ታሕቲ"
    },
    "wordplayJoke": "ንግሆ ↔ ምሸት (ምሸት ማለት ምሸት እዩ)!",
    "hostAnswerNote": "፡ ሀ) ምሸት ማለት ምሸት እዩ።"
  },
  "tk-synant-09": {
    "question": "ሓድሽ ማለት ሓዲሽ ማለት እዩ። ካብዞም ናይ ትግርኛ ቃላት ኣየናይ እዩ መ ዋዕ ቃላት (ኣረጊት) ዝብል ትርጉም ዘለዎ?",
    "optionsByNb": {
      "ኣረጊት": "ኣረጊት",
      "ንእሽቶ": "ንእሽቶ",
      "ቀልጢፉ": "ቀልጢፉ",
      "ቅኑዕ": "ቅኑዕ"
    },
    "wordplayJoke": "ሓድሽ ↔ ኣረጊት (ኣረጊት = ኣረጋዊ)",
    "hostAnswerNote": "፡ ኣ) ኣረጊት ማለት ኣረጋዊ ማለት እዩ።"
  },
  "tk-synant-10": {
    "question": "ላዕሊ ማለት ኣብ ላዕሊ ማለት እዩ። ንኣንጻሩ (ታሕቲ/ኣብ ታሕቲ) ዝገልጽ ቃል ምረጽ!",
    "optionsByNb": {
      "ታሕቲ": "ታሕቲ",
      "የማን": "የማን",
      "ጸጋም": "ጸጋም",
      "ውሽጢ": "ውሽጢ"
    },
    "wordplayJoke": "ላዕሊ ↔ ታሕቲ (ታሕቲ = ትሕቲ)። የማን = የማን፣ ጸጋም = ጸጋም",
    "hostAnswerNote": "፡ ኣ) ታሕቲ ማለት ትሕቲ ማለት እዩ።"
  },
  "tk-synant-11": {
    "question": "ዓርኪ ማለት ፈታዊ ማለት እዩ። ካብዞም ቃላት ኣየናይ እዩ ተመሳሳሊ ቃል (ፈታዊ/መሓዛ) ዝኾነ?",
    "optionsByNb": {
      "መሓዛ": "መሓዛ",
      "ጸላኢ": "ጸላኢ",
      "ምሸት": "ምሸት",
      "ሓዘን": "ሓዘን"
    },
    "wordplayJoke": "ዓርኪ ≈ መሓዛ (መሓዛ = ፈታዊ/መሓዛ)",
    "hostAnswerNote": "፡ ኣ) መሓዛ ማለት እውን ፈታዊ/መሓዛ ማለት እዩ።"
  },
  "tk-synant-12": {
    "question": "ሓቂ ማለት ሓቂ/ቅኑዕ ማለት እዩ። ኣየናይ ናይ ትግርኛ ቃል እዩ ምስኡ ዝመሳሰል ትርጉም ዘለዎ?",
    "optionsByNb": {
      "ቅኑዕ": "ቅኑዕ",
      "ሓሶት": "ሓሶት",
      "ጸልማት": "ጸልማት",
      "ቀስ": "ቀስ"
    },
    "wordplayJoke": "ሓቂ ≈ ቅኑዕ (ቅኑዕ/ሓቂ)፣ እንተኾነ ሓሶት ማለት ሓሶት ማለት እዩ!",
    "hostAnswerNote": "፡ ኣ) ቅኑዕ (ቅኑዕ/እሙን)።"
  },
  "tk-synant-13": {
    "question": "መንገዲ ማለት መንገዲ ማለት እዩ። ኣብ ትግርኛ ካልእ ኣየናይ ቃል እዩ ዳርጋ ተመሳሳሊ ትርጉም ዘለዎ (ጎደና/መንገዲ)?",
    "optionsByNb": {
      "ጎደና": "ጎደና",
      "ባሕሪ": "ባሕሪ",
      "ገዛ": "ገዛ",
      "ማይ": "ማይ"
    },
    "wordplayJoke": "መንገዲ ≈ ጎደና (ጎደና = ጎደና/መንገዲ)",
    "hostAnswerNote": "፡ ኣ) ጎደና ማለት መንገዲ ማለት እዩ።"
  },
  "tk-synant-14": {
    "question": "ፍቕሪ ማለት ፍቕሪ ማለት እዩ። ነቲ ኣንጻር ቃል ዝኾነ ርኸብ!",
    "optionsByNb": {
      "ጽልኢ": "ጽልኢ",
      "ሓጎስ": "ሓጎስ",
      "ሰላም": "ሰላም",
      "ዓርኪ": "ዓርኪ"
    },
    "wordplayJoke": "ፍቕሪ ↔ ጽልኢ (ጽልኢ = ጽልኢ)",
    "hostAnswerNote": "፡ ኣ) ጽልኢ ማለት ጽልኢ ማለት እዩ።"
  },
  "tk-synant-15": {
    "question": "ስድራቤት ማለት ስድራቤት ማለት እዩ። ምስኡ ብተመሳሳሊ ቃል ዝተኣሳሰር ኣየናይ እዩ?",
    "optionsByNb": {
      "ቤተሰብ": "ቤተሰብ",
      "ገመል": "ገመል",
      "ጨው": "ጨው",
      "ብርሃን": "ብርሃን"
    },
    "wordplayJoke": "ስድራቤት ≈ ቤተሰብ (ቤተሰብ = ስድራቤት)",
    "hostAnswerNote": "፡ ኣ) ቤተሰብ።"
  },
  "tk-eritrea-01": {
    "question": "እዚ ስእሊ እንታይ የርኢ፣ ኣብ ማእከሉኸ እንታይ እንስሳ ደው ኢሉ ኣሎ?",
    "optionsByNb": {
      "Eritreas samfunnsvåpen – med en kamel": "ሃገራዊ ኣርማ ኤርትራ – ምስ ገመል",
      "Eritreas samfunnsvåpen – med en løve": "ሃገራዊ ኣርማ ኤርትራ – ምስ ኣንበሳ",
      "Eritreas samfunnsvåpen – med en ørn": "ሃገራዊ ኣርማ ኤርትራ – ምስ ንስሪ",
      "Eritreas byvåpen – med en gaselle": "ናይ ከተማ ኣርማ ኤርትራ – ምስ ዓጋዜን"
    },
    "wordplayJoke": "እዚ ሃገራዊ ኣርማ ኤርትራ እዩ! ገመል ንጽንዓት፣ ንትዕግስትን ንጻዕርን ትውክል።",
    "hostAnswerNote": "፡ ሃገራዊ ኣርማ ኤርትራ ምስ ገመል።"
  },
  "tk-eritrea-02": {
    "question": "ናይ ኤርትራ ባንዴራ ተመልከት! ኣብቲ ቀይሕ ሰለስተ ኩርናዕ ዘሎ ምልክት እንታይ እዩ?",
    "optionsByNb": {
      "En gyllen olivenkrans med grener og blader": "ወርቃዊ ናይ ኣውሊዕ ኣኽሊል ምስ ጨናፍርን ቆጽልን",
      "En femtakket gyllen stjerne": "ሓሙሽተ ኩርናዕ ዘለዋ ወርቃዊት ኮኾብ",
      "En hvit halvmåne": "ጻዕዳ ወርሒ",
      "Et gyllent sverd": "ወርቃዊ ሰይፊ"
    },
    "wordplayJoke": "እቲ ወርቃዊ ናይ ኣውሊዕ ኣኽሊል 30 ቆጽሊ ኣለዎ፣ ንሰላምን ዕርክነትን ድማ ይውክል!",
    "hostAnswerNote": "፡ ወርቃዊ ናይ ኣውሊዕ ኣኽሊል ።"
  },
  "tk-eritrea-03": {
    "question": "እዛ ከተማ ምስ ዕንጨይቲ ሮማን ድንቂ ህንጻታትን ኣብ ከፍታ ዘላ አየናይ እያ?",
    "optionsByNb": {
      "Asmara": "ኣስመራ",
      "Keren": "ከረን",
      "Massawa": "ምጽዋዕ",
      "Assab": "ዓሰብ"
    },
    "wordplayJoke": "እዛ ዋና ከተማ ኣስመራ (ኣስመራ) ኮይና፣ ብፍሉይ ስነ-ህንጻኣ ኣብ መዝገብ ዓለምለኻዊ ውርሻ ዩኔስኮ ዝፍለጥ እዩ!",
    "hostAnswerNote": "፡ ኣ) ኣስመራ (ኣስመራ)።"
  },
  "tk-eritrea-04": {
    "question": "እዚ ስእሊ እዚ ካብ ሓደ ፍሉጥ ገማግም ባሕርይን ወደብን ቀይሕ ባሕሪ ዝተወስደ እዩ። እታ ከተማ መን ትባሃል?",
    "optionsByNb": {
      "Massawa": "ምጽዋዕ",
      "Dekemhare": "ደቀምሓረ",
      "Mendefera": "መንደፈራ",
      "Barentu": "ባረንቱ"
    },
    "wordplayJoke": "ምጽዋዕ ከምኡውን ናይ ቀይሕ ባሕሪ ዕንቁ ተባሂላ ትጽዋዕ",
    "hostAnswerNote": "፡ ሀ) ምጽዋዕ"
  },
  "tk-eritrea-05": {
    "question": "እዚ ብኽልተ ኣኽራን ዝተኸበበ ቀጠልያ ከተማ ካልኣይቲ ዓባይ ከተማ ኤርትራ እያ። ምንታይ ትባሃል?",
    "optionsByNb": {
      "Keren": "ከረን",
      "Assab": "ዓሰብ",
      "Massawa": "ምጽዋዕ",
      "Tesseney": "ብሰነይ"
    },
    "wordplayJoke": "ከረን ብዕሉቕ ዕዳጋን ብሉያት ኦም ኣብኡን ፍልጥቲ እያ",
    "hostAnswerNote": "፡ ሀ) ከረን"
  },
  "tk-eritrea-06": {
    "question": "ኣብ ምሉእ ገማግም ባሕሪ ምብራቕ ኤርትራ ዝርከብ ፍሉጥ ባሕሪ ኣየናይ እዩ?",
    "optionsByNb": {
      "Rødehavet": "ቀይሕ ባሕሪ",
      "Middelhavet": "ማእከላይ ባሕሪ",
      "Indiahavet": "ህንዲ ባሕሪ",
      "Svartehavet": "ጸሊም ባሕሪ"
    },
    "wordplayJoke": "ቀይሕ = rød ባሕሪ = hav ቀይሕ ባሕሪ ማዕረ ቀይሕ ባሕሪ እዩ",
    "hostAnswerNote": "፡ ሀ) ቀይሕ ባሕሪ"
  },
  "tk-eritrea-07": {
    "question": "ኣብ ደቡባዊ ገማግም ባሕሪ ኤርትራ ዝርከብ ኣገዳሲ ወደብ ከተማ መን ይባሃል?",
    "optionsByNb": {
      "Assab": "ዓሰብ",
      "Nakfa": "ናቕፋ",
      "Asmara": "ኣስመራ",
      "Adi Quala": "ዓዲ ቐዃላ"
    },
    "wordplayJoke": "ዓሰብ ኣብ ደቡብ ኣብ ገማግም ቀይሕ ባሕሪ ይርከብ",
    "hostAnswerNote": "፡ ሀ) ዓሰብ"
  },
  "tk-eritrea-08": {
    "question": "እታ ኣብ ሰሜን እትርከብ ከተማ ናቕፋ ንኩሉ ኣብ ኤርትራ መዓልታዊ ዝጥቀመሉ ነገር ስም ሂባ እያ። ንሱ እንታይ እዩ?",
    "optionsByNb": {
      "Valutaen og pengene i landet": "ናይ ሃገር ባንክን ገንዘብን",
      "Det høyeste fjellet i landet": "ናይ ሃገር ልዑል ጎቦ",
      "Eritreas nasjonalinstrument": "ናይ ኤርትራ ሃገራዊ መሳርሒ",
      "Den lengste elven i landet": "ናይ ሃገር ነዊሕ ወሓዚ"
    },
    "wordplayJoke": "ገንዘብ ኤርትራ ናቕፋ ይባሃል - ብምኽንያት ታሪኻዊት ከተማ ናቕፋ",
    "hostAnswerNote": "፡ ሀ) ናይ ሃገር ገንዘብ (ናቕፋ)"
  },
  "tk-eritrea-09": {
    "question": "ካብ ኣስመራ ብደቡብ ኣስታት ርሕቀት ኣርባዕተ ዓሰርተ ኪሎ ሜተር ርሒቓ ብፍረታትን ሕርሻን ፍልጥቲ ዝኾነት ከተማ ኣየናይ እያ?",
    "optionsByNb": {
      "Dekemhare": "ደቀምሓረ",
      "Massawa": "ምጽዋዕ",
      "Assab": "ዓሰብ",
      "Nakfa": "ናቕፋ"
    },
    "wordplayJoke": "ደቀምሓረ ኣብ ደጋዊ ከባቢ የማን ደቡብ ኣስመራ ትርከብ",
    "hostAnswerNote": "፡ ሀ) ደቀምሓረ"
  },
  "tk-eritrea-10": {
    "question": "ኣብ ባንዴራ ኤርትራ እትርከብ ሰማያዊ ሕብሪ እንታይ ተመክሮ?",
    "optionsByNb": {
      "Havet og rikdommene i Rødehavet": "ባሕሪን ሃብቲ ቀይሕ ባሕሪን",
      "Fjellene i høylandet": "ኣኽራን ከባቢ ደጋ",
      "Skogene og landbruket": "ዳር ከተማን ሕርሻን",
      "Ørkensanden": "ሑጻ በረኻ"
    },
    "wordplayJoke": "ቀጠልያ = ፍረ ዘለዎ መሬት ሰማያዊ = ቀይሕ ባሕሪ ቀይሕ = ትብዓት ህዝቢ ብጫ = ሰላም",
    "hostAnswerNote": "፡ ሀ) ባሕሪ (ቀይሕ ባሕሪ)"
  },
  "tk-eritrea-11": {
    "question": "ስም ዋና ከተማ ኣስመራ ብፊደላት ትግርኛ ከመይ ጌርካ ይጸሓፍ?",
    "optionsByNb": {
      "ኣስመራ": "ኣስመራ",
      "ኣሽመራ": "ኣሽመራ",
      "ከረን": "ከረን",
      "ዓሰብ": "ዓሰብ"
    },
    "wordplayJoke": "ኣ ስ መ ራ - ንቡር ስ ብዘይ ቆብዕ ኣብ ኣስመራ ርኸብ",
    "hostAnswerNote": "፡ ሀ) ኣስመራ"
  },
  "tk-eritrea-12": {
    "question": "ስም ከተማ ብትግርኛ ስማዕ! ኣየናይ ፍሉጥ ወደብ ከተማ እዩ ዝተነበበ?",
    "optionsByNb": {
      "Massawa": "ምጽዋዕ",
      "Keren": "ከረን",
      "Asmara": "ኣስመራ",
      "Barentu": "ባረንቱ"
    },
    "wordplayJoke": "ምጽዋዕ ናይ ትግርኛ ስም ናይ ወደብ ከተማ ምጽዋዕ እዩ",
    "hostAnswerNote": "፡ ሀ) ምጽዋዕ"
  },
  "tk-pic-01": {
    "question": "እዚ ስእሊ እዚ እንታይ እዩ? መረጸታት መልሲ ብትግርኛ ስማዕ እሞ ቅኑዕ መልሲ ምረጽ",
    "optionsByNb": {
      "ጀበና": "ጀበና",
      "ገዛ": "ገዛ",
      "መጽሓፍ": "መጽሓፍ",
      "ወርሒ": "ወርሒ"
    },
    "wordplayJoke": "ጀበና ባህላዊ ኤርትራዊ ናይ ጸባ ወይ ቡና መግለጺ እዩ",
    "hostAnswerNote": "፡ ሀ) ጀበና"
  },
  "tk-pic-02": {
    "question": "ኣብቲ ስእሊ ዘሎ እንስሳ ርአ! እዚ እንስሳ እዚ ብትግርኛ እንታይ ይበሃል?",
    "optionsByNb": {
      "ኣንበሳ": "ኣንበሳ",
      "ገመል": "ገመል",
      "ዓሳ": "ዓሳ",
      "ከልቢ": "ከልቢ"
    },
    "wordplayJoke": "ገመል ማለት ገመል እዩ!",
    "hostAnswerNote": "፡ ገመል"
  },
  "tk-pic-03": {
    "question": "እዚ ስእሊ እንታይ የርኢ? ነቶም ምርጫታት ስምዕ እሞ ቅኑዕ ናይ ትግርኛ ቃል ሕረ።",
    "optionsByNb": {
      "ጸሓይ": "ጸሓይ",
      "ወርሒ": "ወርሒ",
      "ማይ": "ማይ",
      "ኦም": "ኦም"
    },
    "wordplayJoke": "ጸሓይ!",
    "hostAnswerNote": "፡ ጸሓይ።"
  },
  "tk-pic-04": {
    "question": "ናብቲ ስእሊ ብጽንዓት ርአ! እቲ እትርእዮ ዘለኻ ምስ እንታይ ትግርኛ ቃል ይቃጮ?",
    "optionsByNb": {
      "ጸሓይ": "ጸሓይ",
      "ወርሒ": "ወርሒ",
      "ብርሃን": "ብርሃን",
      "ገዛ": "ገዛ"
    },
    "wordplayJoke": "ወርሒ ማለት ወርሒ እዩ!",
    "hostAnswerNote": "፡ ለ) ወርሒ።"
  },
  "tk-pic-05": {
    "question": "እዚ እንታይ ስእሊ እዩ? ነቶም ኣርባዕተ ትግርኛ ቃላት ብምስማዕ ቅኑዕ ምረጽ!",
    "optionsByNb": {
      "ገዛ": "ገዛ",
      "መንገዲ": "መንገዲ",
      "ኦም": "ኦም",
      "ዓሳ": "ዓሳ"
    },
    "wordplayJoke": "ገዛ ማለት ቤተ ሰብ ዝነብረሉ ቦታ እዩ!",
    "hostAnswerNote": "፡ ገዛ (ቤት)።"
  },
  "tk-pic-06": {
    "question": "ኣብቲ ስእሊ ዘሎ ነገር ብትግርኛ እንታይ ይበሃል? ስማዕን መልስን!",
    "optionsByNb": {
      "መጽሓፍ": "መጽሓፍ",
      "ጀበና": "ጀበና",
      "ማይ": "ማይ",
      "ክራር": "ክራር"
    },
    "wordplayJoke": "መጽሓፍ ማለት መጽሓፍ እዩ!",
    "hostAnswerNote": "፡ መጽሓፍ (መጽሓፍ)።"
  },
  "tk-pic-07": {
    "question": "እዚ ስእሊ እዚ እንታይ እዩ? ነተን ኣርባዕተ ሓጸርቲ ቃላት ትግርኛ ኣስማዕቲ ንኽኑጽ ምረጽ!",
    "optionsByNb": {
      "ኦም": "ኦም",
      "ማይ": "ማይ",
      "ዓሳ": "ዓሳ",
      "ገዛ": "ገዛ"
    },
    "wordplayJoke": "ኦም ማለት ኦም እዩ!",
    "hostAnswerNote": "፡ ኦም."
  },
  "tk-pic-08": {
    "question": "ስእሊ ርአ! ምስ እዚ ስእሊ ዝዛመድ ቃል ትግርኛ ኣየናይ እዩ፧",
    "optionsByNb": {
      "ጣይታ": "ጣይታ",
      "ማይ": "ማይ",
      "ቡን": "ቡን",
      "ጸሓይ": "ጸሓይ"
    },
    "wordplayJoke": "ማይ = ማይ!",
    "hostAnswerNote": "፡ ለ) ማይ (ማይ)።"
  },
  "tk-pic-09": {
    "question": "እቲ ስእሊ እንታይ እንስሳ የርኢ? ነቲ ናይ እንስሳታት ስም ብትግርኛ ብምስማዕ ቅኑዕ ምረጽ!",
    "optionsByNb": {
      "ኣንበሳ": "ኣንበሳ",
      "ገመል": "ገመል",
      "ዓሳ": "ዓሳ",
      "ከልቢ": "ከልቢ"
    },
    "wordplayJoke": "ኣንበሳ = አንበሳ!",
    "hostAnswerNote": "፡ ኣንበሳ (አንበሳ)።"
  },
  "tk-pic-10": {
    "question": "ኣብቲ ስእሊ ዘሎ እንስሳ ብትግርኛ እንታይ ይበሃል? ነቶም መማረጺታት ኣስተውዕሎም!",
    "optionsByNb": {
      "ዓሳ": "ዓሳ",
      "ገመል": "ገመል",
      "ኣንበሳ": "ኣንበሳ",
      "ተዅላ": "ተዅላ"
    },
    "wordplayJoke": "ዓሳ ማለት ዓሳ ማለት እዩ!",
    "hostAnswerNote": "፡ ዓሳ"
  },
  "tk-pic-11": {
    "question": "መን እዩ እዚፍሉጥ ኤርትራዊ ናይ ሙዚቃ መሳርሒ ስም? ስማዕ እሞ ሕረ",
    "optionsByNb": {
      "ክራር": "ክራር",
      "ከበሮ": "ከበሮ",
      "ጀበና": "ጀበና",
      "መጽሓፍ": "መጽሓፍ"
    },
    "wordplayJoke": "ክራር እቲፍሉጥ ናይ ገመድ መሳርሒ እዩ! ከበሮ ድማ ከበሮ እዩ።",
    "hostAnswerNote": "፡ ሀ) ክራር።"
  },
  "tk-pic-12": {
    "question": "እዚ ስእሊ እዚ ምንታይ እዩ ዝርኢ? ነቶ ልርባዕቲ ቃላት ትግርኛ ስማዕ!",
    "optionsByNb": {
      "ጣይታ": "ጣይታ",
      "ማይ": "ማይ",
      "ጀበና": "ጀበና",
      "ወርሒ": "ወርሒ"
    },
    "wordplayJoke": "ጣይታ ፍሉጥ ኤርትራዊ መግቢ እዩ!",
    "hostAnswerNote": "ጣይታ።"
  },
  "tk-pic-13": {
    "question": "እዚ ስእሊ እዚ ምንታይ እዩ? ነቶም መማረጺታት ብትግርኛ ስማዕና ቅኑዕ ምረጽ!",
    "optionsByNb": {
      "ኮኾብ": "ኮኾብ",
      "ጸሓይ": "ጸሓይ",
      "ወርሒ": "ወርሒ",
      "ባሕሪ": "ባሕሪ"
    },
    "wordplayJoke": "ኮኾብ ማለት ከዋኽብቲ ማለቱ እዩ!",
    "hostAnswerNote": "ኮኾብ።"
  },
  "tk-pic-14": {
    "question": "ነዚ ስእሊ ርአ! ብትግርኛ እንታይ ይበሃል? ነቶም መማረጺታት ስማዕ!",
    "optionsByNb": {
      "እምባ": "እምባ",
      "ባሕሪ": "ባሕሪ",
      "ማይ": "ማይ",
      "ገዛ": "ገዛ"
    },
    "wordplayJoke": "እምባ ወይ ጎቦ ማለት ከረን ወይ ከባቢ እዩ!",
    "hostAnswerNote": "እምባ።"
  },
  "tk-pic-15": {
    "question": "ነዚ ስእሊ ርአ! ስም እዚ ነገር እዚ ብትግርኛ ካብ ኣየናይ ፊደል ይጅምር?",
    "optionsByNb": {
      "ጀ": "ጀ",
      "ገ": "ገ",
      "መ": "መ",
      "ጸ": "ጸ"
    },
    "wordplayJoke": "ጀበና ብፊደል ጀ ይጅምር!",
    "hostAnswerNote": "ጀ (ከም ኣብ ጀበና ዘሎ)።"
  },
  "tk-pic-16": {
    "question": "ነቶም ኣርባዕተ ቃላት ትግርኛ ስማዕ! ሰለስተ እንስሳታት እዮም፣ ሓደ ግና ኣይውክልን። ኣየናይ እዩ?",
    "optionsByNb": {
      "ኣንበሳ": "ኣንበሳ",
      "ገመል": "ገመል",
      "ዓሳ": "ዓሳ",
      "መጽሓፍ": "መጽሓፍ"
    },
    "wordplayJoke": "ኣንበሳ፡ ገመል፡ ከምኡውን ዓሳ እንስሳታት እዮም — መጽሓፍ ግና መጽሓፍ ማለት እዩ!",
    "hostAnswerNote": "መጽሓፍ።"
  }
};
