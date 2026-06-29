const path = require("path");
const fs = require("fs");

const Intentspath=path.join(__dirname,"data","intents.json")
const intents = JSON.parse(fs.readFileSync(Intentspath, "utf-8"))

// normalize the data received to lower case.
function normalize(data){
    return data.toLowerCase()
}

// function which calculates which keyword appears most common in the data received.
function intentScore(data,intent){
    let score = 0;
    for(const keyword of intent.keywords){
        if (data.includes(keyword)) {
            score += 1
        }
    }
    return score;
}

// function which returns the best intent corresponding to the keywords in the data sent by the client, based on the score.
function bestIntent(data,currentStage){
    const globalIntents = intents.global_intents // global intents in the JSON file which are always available, no matter the stage.
    const stageIntents = intents.intents.filter(intent => intent.stage === currentStage); // stage specific intents in the JSON file which have the same stage.
    let best=null
    let bestScore=0;
    // we first check whether the intent exists in the current stage.
    for(const intent of stageIntents){
        const s = intentScore(data,intent)
        if(s > bestScore){
            bestScore=s;
            best = intent
        }
    }
    // if we do not find the intent in the current stage it  may exist in the global intents
    if (!best){
        for(const intent of globalIntents){
            const s = intentScore(data,intent)
            if(s > bestScore){
                bestScore=s
                best = intent
            }
        }
    }
    // returning the best matched intent.
    if (bestScore > 0){
        return best
    }
    // we found nothing in the current stage as well as the global intents.
    else {
        return null
    }
}

// search the desired intent according to the id
function intentID(id){
    const allIntents=[
        ...intents.intents, // regular intents
        ...intents.global_intents // global intents
    ]
    return allIntents.find(i => i.id === id) || null
}

module.exports = {
    normalize,
    intentScore,
    bestIntent,
    intentID,
}