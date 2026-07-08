## *Z.O.E*  backend architecture

### intents.json
    Each intent contains the fields:
    1.id: the name of the intent.
    2.stage : the stage of the intent.
    3.keywords: an array which contains the keywords for that intent.
    4.response : an array containing the responses for that intent.
    5. options : possible next intents.
    6.next_stage: the next stage of the state.
    7.context_updates(optional) : update the context of the conversation.

### Memory sessions:
    The backend uses socket.io to communicate with the frontend.
    Each socket connection is associated with a user connection.
    The backend smartly stores a memory session per user, using the map function. 
    The session associated with each user stores history arrays, so that the backend can remember the conversation history.

### Intent Matching functions:
The file *IntentMatcher.js* contains functions which we use to pick the matching intent.

    1. normalize(data) : This function is used to convert the user's content into uniform lowercase text.
    2. intentScore(data,intent) : This function calculates the score of an intent, by counting the number of matching keywords to that intent.
    3. bestIntent(data,currentStage) : This function picks the intent from the current stage with the highest score looking through regular and global intents, if nothing is found, we must fallback.
    4. intentID(id) : This function simply finds the intent with the id passed to it, if nothing is found it returns null.
                                                                                            

The server receives the user question from the frontend using the *question* event flag and a new session is associated with this socket id. We then use the bestIntent() function to find the appropriate intent, if nothing is found a fallback is triggered and the fallback count associated with the session is incremented. If we find a matching intent, we update the stage.
    
    getResponses(intent,session): fetch the reponse of the matched intent.


 This function's responsibility is to fetch the response of the matching intent. If the matched intent is *another_question*, we rotate through its responses array. If the matched intent  is a regular intent we add a new prefix to it everytime that specific intent is triggered. The whole purpose of this rotation is to not repeat the exact word to word response when that intent is triggered multiple times, thus preventing monotony.
Now, the returned response is emitted over the socket using the *answer* flag to the frontend to display. 


### Sample 20 turn conversation (shortened responses):

```json
[
  {"sender": "BOT", "text": "Hello! How can I help you today? Type 'hi' to start!"},
  {"sender": "USER", "text": "hi"},
  {"sender": "BOT", "text": "Welcome to THD! What is your preferred language to learn in – 'English' or 'German'?"},
  {"sender": "USER", "text": "I prefer english"},
  {"sender": "BOT", "text": "Are you looking for a Bachelor's degree course or a Master's degree? Type 'English Bachelor' or 'English Master'."},
  {"sender": "USER", "text": "English Bachelor"},
  {"sender": "BOT", "text": "We offer English Bachelors in AI, Energy Systems, Health Informatics, Management, and Tourism. Want to discuss applications, the job market, or housing?"},
  {"sender": "USER", "text": "tell me about application process"},
  {"sender": "BOT", "text": "The process is straightforward. Would you like to learn about the documents, deadlines, or language requirements?"},
  {"sender": "USER", "text": "documents"},
  {"sender": "BOT", "text": "Required: University entrance qualification, passport/ID, photo, CV, and optional internship proof. Want to know about deadlines or language next?"},
  {"sender": "USER", "text": "i want to know about the application deadline"},
  {"sender": "BOT", "text": "Winter semester: 15 April–15 July. Summer semester: 1 October–15 January. Should we cover language requirements, or do you have another question?"},
  {"sender": "USER", "text": "language requirements please"},
  {"sender": "BOT", "text": "English programs require IELTS 6+ (B2). German programs require Goethe B2. Would you like to ask another question?"},
  {"sender": "USER", "text": "other question"},
  {"sender": "BOT", "text": "Sorry, I didn't quite get that. Could you try again, only say it a little differently?"},
  {"sender": "USER", "text": "another question"},
  {"sender": "BOT", "text": "You can ask about housing, jobs, visas, fees, campus, student life, credit transfers, ID cards, Mensa, Wifi, exams, transport, or contacts."},
  {"sender": "USER", "text": "tell me about housing"},
  {"sender": "BOT", "text": "Average rent in Deggendorf is €595/month, but student housing is cheaper. Want details on student accommodations or private accommodations?"},
  {"sender": "USER", "text": "private accomodations"},
  {"sender": "BOT", "text": "Private options include Studentenpark 1 & 2, Schachinger Gärten, ERL, DSV, and Wagner. Want to view their rents or ask something else?"},
  {"sender": "USER", "text": "view their rents"},
  {"sender": "BOT", "text": "Average rents vary: Bahnhofstraße (€350–€430), Finkenhof (€362–€504), DSV (€350+). Contact others directly. Want to know about housing portals?"},
  {"sender": "USER", "text": "housing websites please"},
  {"sender": "BOT", "text": "Try wg-gesucht.de, immobilienscout24.de, immowelt.de, or ebay-kleinanzeigen.de. Would you like to ask another question?"},
  {"sender": "USER", "text": "another question"},
  {"sender": "BOT", "text": "Sure! What's next? Options include jobs, visas, tuition fees, campus life, network access, and transport."},
  {"sender": "USER", "text": "tell me about the job market in deggendorf"},
  {"sender": "BOT", "text": "Unemployment is low (4%), mostly in manufacturing and engineering. THD hires too, but English-only or unskilled student jobs are highly competitive."},
  {"sender": "USER", "text": "show me a list of job portals"},
  {"sender": "BOT", "text": "Check LinkedIn (search 'Werkstudent'), Indeed.de, StepStone.de, and the official government portal (arbeitsagentur.de). Next question?"},
  {"sender": "USER", "text": "another question"},
  {"sender": "BOT", "text": "Happy to keep going! We can still cover visas, fees, campus locations, student ID cards, Mensa, or transport."},
  {"sender": "USER", "text": "i wanna know about the visa process"},
  {"sender": "BOT", "text": "Apply after admission. You need a blocked account (€11,904), health insurance, passport, and an embassy interview. Want details on the blocked account?"},
  {"sender": "USER", "text": "okay tell me about blocked account"},
  {"sender": "BOT", "text": "It's a mandatory bank account proving living funds where you withdraw a set limit monthly. Providers: Expatrio, Fintiba, Coracle, Sparkasse. Health insurance next?"},
  {"sender": "USER", "text": "i wanna know about health insurance"},
  {"sender": "BOT", "text": "Insurance is mandatory. You register with public providers like TK, AOK, or Barmer using your passport and student status. Want info on family visas?"},
  {"sender": "USER", "text": "family visa please"},
  {"sender": "BOT", "text": "The Family Reunification Visa lets dependents join you. Spouses must prove German A1 proficiency. Children under 16 don't need it. Next question?"}
]
```