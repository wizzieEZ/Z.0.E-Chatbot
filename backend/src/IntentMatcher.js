import path from "path";
import fs from "fs";

const Intentspath=path.join(__dirname,"data","intents.json")
const intents = JSON.parse(fs.readFileSync(Intentspath, "utf-8"))

function normalize(data){
    return data.toLowerCase()
}

function intentScore(data,intent){
    let score = 0;
    for(const keyword of intent.keywords){
        if (data.includes(keyword)) {
            score += 1
        }
    }
    return score;
}

