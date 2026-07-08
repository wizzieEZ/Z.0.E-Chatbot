# *Z.O.E* Setup:

Welcome to Z.O.E, an intelligent chatbot that helps you with THD  related topics.

### Requirements:
    1. Make sure have the latest version of node.js, preferably v24.14.1.
    2. You must have the node packet manager(npm) installed.
### Installation & Usage:
1. Clone the git repository on your computer.

2. Make sure you are on the **main** branch, you can use this command:
```bash
 git checkout main
   ```
3. Once you are on the **main** branch, you must install all dependencies.

4. Switch to the **frontend** directory and install all dependencies using these commands:

```bash
cd frontend
npm install
```
5. Now you must navigate out of the **frontend** directory and into the **backend** directory and install all **backend** dependencies using these commands:

```bash
cd ../backend
npm install
```
6. You must now navigate back to the **frontend** directory and compile the **frontend** to get the static files, you can do this using these command:

```bash
cd ../frontend
npm run build 
```
7. You should now see a directory **dist**, this directory contains the static compiled **frontend**, you must now copy this directory and paste it in  **backend/src** directory, you can use these commands:

```bash
cp -r dist ../backend/src/
```
8. Finally, navigate into the **backend** directory and run these commands:

```bash
cd ../backend
npm run start # start is a script defined to run server.js 
```
9. We are done now! Now you can test the chatbot by visiting the port **3000** via your browser, just click this link: [Link to the chatbot](http://localhost:3000/):