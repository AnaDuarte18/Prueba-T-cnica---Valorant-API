# React + Vite + TypeScript

Valorant API: 

Single-page application using the Valorant API (an extensive API containing data of most in-game items, assets and more extracted from the game files) to make two different games with a React UI. To select which game to play, in the start page there are two buttons with the games‘ names. When the user clicks one, the display changes to render the chosen game.  If the user clicks the button to show the other game, the first one returns to a hidden display and the new one is rendered. This is done using the useState React hook, so whenever the state changes (one of the buttons gets clicked), React re-renders the component without reloading the page to reflect those changes in the user interface.

The first game, Team design: Game where the user selects a map with its respective name and image. The user has to select five agents to play that map. The maps are shown in a grid-like display, where their name, role and image are shown. The user is able to search agents by typing their name in the search bar. The team selection and map data are posted to the local mySQL database as a “team”, which is displayed under the search bar after posting. Next to it, there’s a button connected to a function to remove the saved team from the database.

 The maps, teams and agents’ information is fetched in the frontend from the database via the backend server and is used in different components for different functions. 

The BuscadorAgentes.jsx component manages the search bar function, comparing the user input in real time with the Agents’ names in the array using the React useEffect hook.

The DevolverEquipo.jsx component shows the created teams and gives the option to delete them. The actual delete function can be found in the App.jsx file. There, the DELETE method is applied where the team’s ID matches the selected one.

SlotsEquipo.jsx is the component that manages the display of empty slots for possible agents and calls the function to add them once they are selected from the imported search bar “BuscadorAgentes”. The component is imported in the App.jsx file, where the function to post the created team can be found, along with the ones to add and remove agents from the available slots.


The mySQL database contains seven different tables. The “agent” table includes each uploaded agents’ ID, image, role and description. The role element must be a foreign key referencing the ID from the table “roles”. There also is a “map” table where the ID, name and image are uploaded. A seed.js code is tasked with fetching and loading the data from the api into the database permanently and making sure no value is repeated. 

For the agent group table, the IDs of the five selected agents are called as foreign keys and an ID is assigned to the group itself. Later, to make sure the tables are in Third Normal Form, in the “group” table there should be a unique ID for the agent group to prevent having the agent_group’s ID be repeated 5 times. This unique ID is later called as a foreign key in the table “team” along with the map’s ID. 

The “game_state” table’s function is to store the Valdle game’s information, like the last time the game was completed, a boolean variable to check if the game was already won, an array with the different guesses the user tried, and the secret agent of the day’s ID and role. These last ones are posted in the database, and when the server starts it checks the difference between the last saved game (last_completed) and the current time. If the time difference is 24 hours or longer, then the table is cleared and a new secret agent is assigned. 


Second game, Guess the agent (inspired by Valdle.gg):

The user has to guess the secret randomly generated agent of the day, typing different character names and getting a hint each round, similarly to Wordle, where if one of the variables coincides with the secret element, it shows in a different color. After guessing the agent, there’s a 24 hour timeout to play again. 
Here the BuscadorAgentes.jsx component gets reused for the searchbar. The secret agent as well as its role are generated directly in the backend and saved in the database so the agent’s name isn’t directly called in the frontend and the users can’t search for it in the browser’s console. The secret agent’s role is fetched in the AgenteSecreto.jsx component, where it gets turned into a string variable and is compared to the selected item’s role’s string. If they coincide, the “role” box where it’s displayed turns green using conditional rendering. Inside the same component, each attempt is posted to the backend server, where the secret agent’s ID gets compared to the one selected by the user. If it matches, the current time is saved, completed is set true (1) and the previous attempts array is saved. The frontend returns the revealed agent in the color green. 


