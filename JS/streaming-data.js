/*
 * Where each film is streaming in the US. Services change every month: check a film on justwatch.com,
 * then edit "on" here and update the date below. "justwatch" is the end of the film's address there.
 * Use null for a film still in theaters: its page then has no Where to Watch section.
 */
const streamingChecked = '2026-12-17';
const streaming = {
  "500dos": {
    "justwatch": "500-days-of-summer",
    "on": {
      "hoopla": "https://www.hoopladigital.com/title/15899526"
    },
    "rent": true
  },
  "across-the-spider-verse": {
    "justwatch": "spider-man-into-the-spider-verse-2",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-70cc6534-1c7f-4462-87a4-3080c49ac9bc",
      "prime": "https://watch.amazon.com/detail?gti=amzn1.dv.gti.7a5ee336-1492-4170-bc14-94a83749b0d3"
    },
    "rent": true
  },
  "american-psycho": {
    "justwatch": "american-psycho",
    "on": {
      "prime": "https://watch.amazon.com/detail?gti=amzn1.dv.gti.eaba4b06-1566-714b-1753-6af0d9bc6912",
      "roku": "https://therokuchannel.roku.com/details/bb4037ee84085c919d3b0bc8fdca7bb9/american-psycho"
    },
    "rent": true
  },
  "avengers-doomsday": null,
  "baahubali": {
    "justwatch": "baahubali-the-beginning",
    "on": {
      "netflix": "https://www.netflix.com/title/80204119",
      "hulu": "https://www.hulu.com/watch/394717a3-4d37-4878-a314-222ff114ef12",
      "xumo": "https://play.xumo.com/free-movies/baahubali-the-beginning/XM03F9VEJQT3PC"
    },
    "rent": true
  },
  "brand-new-day": {
    "justwatch": "spider-man-brand-new-day",
    "on": {},
    "rent": true
  },
  "bumblebee": {
    "justwatch": "bumblebee",
    "on": {
      "paramount": "https://www.paramountplus.com/movies/bumblebee/3vxCeaSHnqJLmatpwS1OzrkdA16h7sN9",
      "kanopy": "https://www.kanopy.com/product/justwatch-16059309"
    },
    "rent": true
  },
  "bvs": {
    "justwatch": "batman-v-superman-dawn-of-justice",
    "on": {
      "max": "https://play.hbomax.com/show/8bc07763-4c11-479c-b36a-ba92a27ab637"
    },
    "rent": true
  },
  "casablanca": {
    "justwatch": "casablanca",
    "on": {
      "max": "https://play.hbomax.com/show/83b99ff6-56a0-4696-aa68-fdd6d3f31efa"
    },
    "rent": true
  },
  "creed-iii": {
    "justwatch": "creed-iii",
    "on": {
      "max": "https://play.hbomax.com/show/3b3196c3-57df-453e-9f18-14d92ba05c79"
    },
    "rent": true
  },
  "dark-knight": {
    "justwatch": "batman-the-dark-knight",
    "on": {
      "max": "https://play.hbomax.com/show/52217243-a137-45d6-9c6a-0dfab4633034"
    },
    "rent": true
  },
  "dark-of-the-moon": {
    "justwatch": "transformers-dark-of-the-moon",
    "on": {
      "paramount": "https://www.paramountplus.com/movies/transformers-dark-of-the-moon/eUuaMYf_QvoZMSM5Sl3yqCrfZdtxiqsL",
      "kanopy": "https://www.kanopy.com/product/justwatch-16059374",
      "hoopla": "https://www.hoopladigital.com/title/18178525"
    },
    "rent": true
  },
  "digger": {
    "justwatch": "digger-2026",
    "on": {}
  },
  "drive": {
    "justwatch": "drive-2011",
    "on": {
      "xumo": "https://play.xumo.com/free-movies/drive/XM0N9QL6STD10J"
    },
    "rent": true
  },
  "eega": {
    "justwatch": "eega",
    "on": {
      "netflix": "https://www.netflix.com/title/81644550"
    }
  },
  "f1": {
    "justwatch": "f1",
    "on": {
      "appletv": "https://tv.apple.com/us/movie/f1-the-movie/umc.cmc.3t6dvnnr87zwd4wmvpdx5came"
    }
  },
  "far-from-home": {
    "justwatch": "spider-man-far-from-home",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-6e497c43-d4da-4e12-b100-d4d38dc2a7ff"
    },
    "rent": true
  },
  "fight-club": {
    "justwatch": "fight-club",
    "on": {
      "pluto": "https://pluto.tv/us/movies/6ada510773415cc4ae13acd6/"
    },
    "rent": true
  },
  "godzilla": {
    "justwatch": "godzilla-1954",
    "on": {
      "max": "https://play.hbomax.com/show/c55254af-0eb0-45f9-9e79-4eb66578a9ca",
      "criterion": "https://www.criterionchannel.com/films/vbra3DzM/godzilla"
    },
    "rent": true
  },
  "homecoming": {
    "justwatch": "spider-man-homecoming",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-d285316b-e1ea-4b50-933a-bb5fd13549c1"
    },
    "rent": true
  },
  "iron-man": {
    "justwatch": "iron-man",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-0c520152-b81f-4c20-9310-003debd1947e"
    },
    "rent": true
  },
  "kalki": {
    "justwatch": "kalki-2898-ad",
    "on": {
      "netflix": "https://www.netflix.com/title/81726031",
      "prime": "https://watch.amazon.com/detail?gti=amzn1.dv.gti.5e6a95ea-424a-49e0-b1db-3a6097ec03f9"
    }
  },
  "mos": {
    "justwatch": "man-of-steel",
    "on": {
      "max": "https://play.hbomax.com/show/73b6c63e-5eb5-4c0d-86f5-c3f398114a15"
    },
    "rent": true
  },
  "no-way-home": {
    "justwatch": "spider-man-no-way-home",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-295fb45a-c8bb-477e-816f-b0706b4d9984"
    },
    "rent": true
  },
  "parasite": {
    "justwatch": "parasite-2019",
    "on": {
      "kanopy": "https://www.kanopy.com/product/justwatch-11347306"
    },
    "rent": true
  },
  "quantumania": {
    "justwatch": "ant-man-3",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-eb1453f3-48aa-4af0-85f5-8ca4916c7415"
    },
    "rent": true
  },
  "return-of-the-jedi": {
    "justwatch": "star-wars-episode-vi-return-of-the-jedi",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-4b6e7cda-daa5-4f2d-9b61-35bbe562c69c"
    },
    "rent": true
  },
  "revenge-of-the-fallen": {
    "justwatch": "transformers-revenge-of-the-fallen",
    "on": {
      "paramount": "https://www.paramountplus.com/movies/transformers-revenge-of-the-fallen/lYWaXVPFO4pLN_oi9R0Ajcm6NjZP18Zd",
      "kanopy": "https://www.kanopy.com/product/justwatch-16059376",
      "hoopla": "https://www.hoopladigital.com/title/18178528"
    },
    "rent": true
  },
  "rogue-one": {
    "justwatch": "rogue-one-a-star-wars-story",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-5ec74210-f970-42b7-a39f-8653c0a9eab8"
    },
    "rent": true
  },
  "sm2": {
    "justwatch": "spiderman-2",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-939fab6f-224f-43cb-8c38-aa454aa89e2b"
    },
    "rent": true
  },
  "sm3": {
    "justwatch": "spider-man-3",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-e64ed3c8-1874-43cd-8ea7-9cf55237aa4b"
    },
    "rent": true
  },
  "spider-man": {
    "justwatch": "spider-man",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-f82b95f5-13da-4acd-b378-7d3f6864919f"
    },
    "rent": true
  },
  "spider-verse": {
    "justwatch": "spider-man-into-the-spider-verse",
    "on": {
      "netflix": "https://www.netflix.com/title/81002747"
    },
    "rent": true
  },
  "spirited-away": {
    "justwatch": "spirited-away",
    "on": {
      "max": "https://play.hbomax.com/show/00ad6746-f3f0-4f6b-b8ea-0997f5880aa5"
    },
    "rent": true
  },
  "star-wars": {
    "justwatch": "star-wars-episode-iv-a-new-hope",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-9a280e53-fcc0-4e17-a02c-b1f40913eb0b"
    },
    "rent": true
  },
  "supergirl": {
    "justwatch": "supergirl-2026",
    "on": {
      "max": "https://play.hbomax.com/show/4120eae3-a1c1-404f-b38f-a9dc986c579f"
    },
    "rent": true
  },
  "superman": {
    "justwatch": "superman-legacy",
    "on": {
      "max": "https://play.hbomax.com/show/b22d075e-d037-4c61-9b03-2e406f293b0e",
      "prime": "https://watch.amazon.com/detail?gti=amzn1.dv.gti.72e041dc-573e-4d1d-87a0-c79ddb7004bd"
    },
    "rent": true
  },
  "superman-1978": {
    "justwatch": "superman",
    "on": {
      "max": "https://play.hbomax.com/show/de1897ac-3fff-48e7-98a1-9247f3a0e40b"
    },
    "rent": true
  },
  "superman-returns": {
    "justwatch": "superman-v-returns",
    "on": {
      "max": "https://play.hbomax.com/show/d8219c9b-95fd-4009-8c18-a0449d3afb04"
    },
    "rent": true
  },
  "sw3": {
    "justwatch": "star-wars-episode-iii-revenge-of-the-sith",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-eb1e2c5f-69bf-4240-a61f-7ffc4e0311b3"
    },
    "rent": true
  },
  "tasm": {
    "justwatch": "the-amazing-spider-man",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-f43ffe63-2c96-4b6c-8fae-84d0d22d6466"
    },
    "rent": true
  },
  "tasm2": {
    "justwatch": "the-amazing-spider-man-2-rise-of-electro",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-c21c733a-18f4-4cdc-b1e8-1ff6b996c0a3"
    },
    "rent": true
  },
  "the-avengers": {
    "justwatch": "avengers-assemble",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-d2ab699b-67da-4906-a7a4-5bc542c953cf"
    },
    "rent": true
  },
  "the-force-awakens": {
    "justwatch": "star-wars-the-force-awakens",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-438ec2e9-a05c-4b01-84f4-18960b363868",
      "starz": "https://www.starz.com/us/en/movies/26915"
    },
    "rent": true
  },
  "the-last-jedi": {
    "justwatch": "star-wars-the-last-jedi",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-4c622e6e-6237-44e7-9aaf-db94de0edc3b"
    },
    "rent": true
  },
  "the-truman-show": {
    "justwatch": "the-truman-show",
    "on": {
      "kanopy": "https://www.kanopy.com/product/justwatch-13092748",
      "hoopla": "https://www.hoopladigital.com/title/13797464"
    },
    "rent": true
  },
  "thor-love-and-thunder": {
    "justwatch": "thor-love-and-thunder",
    "on": {
      "disney": "https://www.disneyplus.com/browse/entity-0007d7a0-2515-411e-9294-2de6a7b8d00e"
    },
    "rent": true
  },
  "transformers": {
    "justwatch": "transformers-bonus",
    "on": {
      "paramount": "https://www.paramountplus.com/movies/transformers/96pgzTLYyv4UektHcH6AfMx2WieY26X4",
      "kanopy": "https://www.kanopy.com/product/justwatch-16059364",
      "hoopla": "https://www.hoopladigital.com/title/18178514"
    },
    "rent": true
  },
  "transformers-one": {
    "justwatch": "transformers-one",
    "on": {
      "netflix": "https://www.netflix.com/title/81783924",
      "prime": "https://watch.amazon.com/detail?gti=amzn1.dv.gti.8d227fa5-dc8e-45bf-be48-bc4f0defe16f",
      "paramount": "https://www.paramountplus.com/movies/transformers-one/WcVpGGwbxtS9BxRAjxEu6ILY2AGYdHKb"
    },
    "rent": true
  }
};
