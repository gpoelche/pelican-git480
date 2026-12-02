// George Poelcher - GIT 480 - Pelican - Prof. Storm 

const fishMap = new Map(); //Map that holds all fish details from appData. Important for showing more details in the popup window.
const caughtFish = []; //Array that holds all of the users' currently caught fish by ID.
const allFishId = []; //Array that holds IDs of every fish. Used for resetting the cards shown in the DOM.

//Constants that hold values related to how hard a fish is to catch. These are used to determine how a container holding this data is stylized.
const diffColors = {easy: "diff-easy", medium: "diff-medium", hard: "diff-hard", legend: "diff-legend"};
const diffRanges = {easy: [1, 49], medium: [50, 69], hard: [70, 100]};

// SVGs that are used consistently for catch button visual status indicator. These are dynamically adjusted as the user toggles the catch status of each fish.
const xSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="24px" width="24px" fill="#e3e3e3"><path d="M6.4,19L5,17.6L10.6,12L5,6.4L6.4,5L12,10.6L17.6,5L19,6.4L13.4,12L19,17.6L17.6,19L12,13.4L6.4,19Z"/></svg>';
const checkSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="24px" width="24px" fill="#e3e3e3"><path d="M9.55,18l-5.7-5.7l1.43-1.42l4.28,4.28l9.18-9.18L20.15,7.4L9.55,18Z"/></svg>';

//Function for initializing the webapp on page open.
//Reads in user save data from localStorage and initializes Map data and loads all fish through loadCards.
async function goFish(){
    //Gathering all fish data from appData.json
    let data = await fetch("./assets/json/appData.json");
    let fishData = await data.json();

    //Now checks to see if fish is in localStorage before loading cards
    //loadCards now updates button text and applies special stylings through ternary conditionals
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_operator
    if(localStorage.getItem("caughtFish")){
        caughtFish.length = 0;
        let temp = localStorage.getItem("caughtFish").split(",").map(Number);
        for(let f of temp){
            caughtFish.push(f);
        }
    }

    //Call loadCards with 
    loadCards(fishData);

    //Checks to see if the user has previously registered fish as caught in localStorage.
    //If so, data stored in localStorage are entered into the caughtFish array.
    //Values must be casted as Numbers with map() or the toggleCatch function will not work properly.

    //Update the fish count and set the total quantity of fish available.
    document.querySelector("#fishCount").textContent = caughtFish.length;
    document.querySelector("#fishTotal").textContent = fishMap.size;
}

//Function that receives a datatype to load fish cards from
//Performs loading differently depending on the datatype received.
function loadCards(data){
    document.querySelector("#cardList").innerHTML = "";
    let temp = "";

    //Check to see if data is an array, which is passed from filteredSearch()
    //This accounts for both resetting the filter form and triggering any chance to the filter form
    if(Array.isArray(data)){

        //The array passed from the filteredSearch function is 2D, so we need to check and see if it is 2D or not.
        //This is done by checking to see if the first index at data is an array or not.
        if(Array.isArray(data[0])){
            for(let [id, fish] of data){
                temp += createFishCard(id, fish);
            }   
        }

        //This executes when a 1D array is passed to the function. This is triggered when filter controls are reset.
        //This lets the user load all fish again without having to run goFish and make an async call to the appData file.
        else{
            if(data.length > 0){
                for(let id of data){
                    temp += createFishCard(id, fishMap.get(id));
                }
            }

            //Return this message if no fish match the results from the search conditions.
            else{
                temp += `<span id="trackerError" class="error">No fish match the selected criteria. Please select new search conditions!</span>`;
            }

        }
    }

    //For the async JSON read data is passed at app launch, which allows the fishMap to be written.
    else{
        for(let card of data.fish){

            //Loading each fish into a card on the screen
            temp += createFishCard(card.id, card);

            //Perform the base declaration for all fish, doesn't include conditional fields like tags or any traits associated to tags
            let tempFish = {
                name: card.name, 
                description: card.description,
                location: card.location,
                time: card.time, 
                season: card.season, 
                weather: card.weather, 
                difficulty: card.difficulty
            };

            //If the fish has tags, add the additional traits associated with each tag.
            if(card.tags){
                tempFish.tags = card.tags;

                //Lgendary info
                if(card.tags.includes("legendary")){
                    tempFish.legendNote = card.legendNote;
                    tempFish.requiredLevel = card.requiredLevel;
                }

                //Bundle info
                if(card.tags.includes("bundle")){
                    tempFish.bundles = card.bundles;
                }

                //Quest info
                if(card.tags.includes("quest")){
                    tempFish.quests = card.quests;
                }
            }

            //Add the fish into the array holding all fishID as well as setting the fish value to the fishMap to perform information retrieval
            allFishId.push(card.id);
            fishMap.set(card.id, tempFish);
        }
    }

    //Removing any elements that may be in this area of the DOM.
    document.querySelector("#cardList").innerHTML += temp;

    //Assign event listeners to all of the toggleCatch and showDetail buttons.
    //These need attached every time this section is rerendered since the DOM is alread loaded.
    for(let button of document.querySelectorAll(".fish-card")){
        button.addEventListener("click", showFishDetails);
    }

    for(let button of document.querySelectorAll(".catch-button")){
        button.addEventListener("click", toggleCatchStatus);
    }
}

//A quick helper function that makes creating fish cards easier. I ended up making this because I was having trouble making changes to the fish cards since I do this in a few places.
function createFishCard(id, fish){
    let wasCaught = caughtFish.includes(id);

    // Setting a max length for the fish description shown on the fish-card preview. This is to keep global sizing expectations to create repeatable card sizings and stylings.
    let maxDesc = 35;
    let desc = fish.description;

    if(desc.length > maxDesc){
        desc = desc.slice(0,maxDesc - 3).trim() + '...';
    }

    return `<section data-fish-id="${id}" class="fish-card${wasCaught ? " was-caught" : ""}"><div class="card-details"><img src="./assets/images/fish/${id}.png" alt="An image of the ${fish.name} from Stardew Valley."><div><h3>${fish.name}</h3><p>${desc}</p></div></div><button class="catch-button">${wasCaught ? xSvg : checkSvg}</button></section>`;
}

// Shows all relevant details that are not initially shown in the pool of cards.
function showFishDetails(e){
    // document.querySelector(".fish-popup").classList.remove("hidden");
    document.querySelector(".fish-popup").classList.remove("off-screen");

    document.querySelector("#menuBlur").className = "";
    document.querySelector(".fish-popup button:last-of-type").innerHTML = checkSvg;
    document.querySelector("#tagDiv").innerHTML = "";

    if(document.querySelector("#locationDiv").classList.contains("hidden")){
        document.querySelector("#locationDiv").classList.remove("hidden");
    }

    if(!document.querySelector("#legendaryNotes").classList.contains("hidden")){
        document.querySelector("#legendaryNotes").classList.add("hidden");
    }

    if(!document.querySelector("#bundlesDiv").classList.contains("hidden")){
        document.querySelector("#bundlesDiv").classList.add("hidden");
        document.querySelector("#bundleList").innerHTML = "";
    }

    if(!document.querySelector("#questsDiv").classList.contains("hidden")){
        document.querySelector("#questsDiv").classList.add("hidden");
        document.querySelector("#questList").innerHTML = "";
    }
    
    //Uses the button to find the card the button was pressed in. Then uses the custom dataset attribute containing the fish ID for the map search.
    let id = Number(e.target.closest(".fish-card").dataset.fishId);
    document.querySelector(".fish-popup").dataset.fishId = id;
    let targetFish = fishMap.get(id);

    document.querySelector(".fish-popup button:last-of-type").className = "";
    if(caughtFish.includes(id)){
        document.querySelector(".fish-popup button:last-of-type").innerHTML = xSvg;
        document.querySelector(".fish-popup button:last-of-type").classList.add("was-caught");
    }

    let popupWindow = document.querySelector(".fish-popup");
    popupWindow.querySelector("img").src = `assets/images/fish/${id}.png`;
    popupWindow.querySelector("img").alt = `An image of the ${targetFish.name} from Stardew Valley.`;
    popupWindow.querySelector("h4").textContent = targetFish.name;
    popupWindow.querySelector("p").textContent = targetFish.description;

    let diffString = parseInt(targetFish.difficulty, 10);
    let behavString = targetFish.difficulty.replaceAll(`${diffString} `, "");
    popupWindow.querySelector("div p:last-of-type").className = "";

    //Only show difficulty and behavior if the fish has a difficulty rating
    if(diffString > 0){
        popupWindow.querySelector("#difficulty").textContent = diffString + " - ";
        popupWindow.querySelector("#behavior").textContent = behavString;

        if(diffString >= diffRanges.easy[0] && diffString <= diffRanges.easy[1]){
            popupWindow.querySelector("div p:last-of-type").classList.add(diffColors.easy);
        }

        else if(diffString >= diffRanges.medium[0] && diffString <= diffRanges.medium[1]){
            popupWindow.querySelector("div p:last-of-type").classList.add(diffColors.medium);
        }

        else if(diffString >= diffRanges.hard[0] && diffString <= diffRanges.hard[1]){
            popupWindow.querySelector("div p:last-of-type").classList.add(diffColors.hard);
        }

        else{
            popupWindow.querySelector("div p:last-of-type").classList.add(diffColors.legend);
        }
    }

    else{
        popupWindow.querySelector("#difficulty").textContent = "";
        popupWindow.querySelector("#behavior").textContent = "";
    }

    popupWindow.querySelector("#locationList").innerHTML = "";
    for(let loc of targetFish.location){
        let temp = document.createElement("li");
        temp.textContent = loc;
        popupWindow.querySelector("#locationList").appendChild(temp);
    }

    popupWindow.querySelector("#timeList").innerHTML = "";
    for(let time of targetFish.time){
        let temp = document.createElement("li");
        temp.textContent = time;
        popupWindow.querySelector("#timeList").appendChild(temp);
    }

    popupWindow.querySelector("#seasonList").innerHTML = "";

    //If a fish is available all year, show "All Year" instead of all four seasons. Minimizes the content loaded in this window to prevent overflow.
    if(targetFish.season.length == 4){
        let temp = document.createElement("li");
        temp.textContent = "All Year";
        popupWindow.querySelector("#seasonList").appendChild(temp);
    }

    else{
        for(let season of targetFish.season){
            let temp = document.createElement("li");
            temp.textContent = season;
            popupWindow.querySelector("#seasonList").appendChild(temp);
        }
    }

    popupWindow.querySelector("#weatherList").innerHTML = "";
    for(let weather of targetFish.weather){
        let temp = document.createElement("li");
        temp.textContent = weather;
        popupWindow.querySelector("#weatherList").appendChild(temp);
    }

    //Checks to see if the fish has tags, loads special fields into the card if it does have tags.
    if(targetFish.tags){
        for(let tag of targetFish.tags){
            let temp = document.createElement("span");
            temp.classList.add(`${tag}-tag`);
            temp.classList.add("tag");
            temp.textContent = tag;
            document.querySelector("#tagDiv").appendChild(temp);
        }

        if(targetFish.tags.includes("legendary")){
            document.querySelector("#legendaryNotes").classList.remove("hidden");
            document.querySelector("#legendaryNotes p").textContent = targetFish.legendNote;
            document.querySelector("#locationDiv").classList.add("hidden");

            if(targetFish.requiredLevel > 0){
                document.querySelector("#legendaryNotes p").innerHTML += ` <br><span class="required">Fishing Level ${targetFish.requiredLevel} required!</span>`;
            }
        }

        if(targetFish.tags.includes("bundle")){
            document.querySelector("#bundlesDiv").classList.remove("hidden");

            for(let bundle of targetFish.bundles){
                let temp = document.createElement("li");
                temp.textContent = bundle + " Bundle";
                popupWindow.querySelector("#bundleList").appendChild(temp);
            }
        }

        if(targetFish.tags.includes("quest")){
            document.querySelector("#questsDiv").classList.remove("hidden");

            for(let quest of targetFish.quests){
                let temp = document.createElement("li");
                temp.textContent = quest;
                popupWindow.querySelector("#questList").appendChild(temp);
            }
        }
    }
}

//Function that toggles a fish's caught status. Status is toggled and the count for the user's caught fish total is updated.
function toggleCatchStatus(e){
    //Since I've moved the listener for showFishDetails to attach to the parent card itself, the status toggle button was opening the popup window.
    //Using this built-in function to manually stop bubbling on the event listener, which fixes this issue.
    e.stopPropagation();

    let id;

    //Fish ID is pulled differently depending on which container the event comes from.
    //Needs to distinguish where the event is from so that the proper query is performed to grab the ID in the fishId dataset.

    //When event is from the popup window
    if(e.target == document.querySelector(".fish-popup #popupStatus")){
        id = Number(e.target.closest(".fish-popup").dataset.fishId);
    }

    //When event is from the fish card in the fish pool
    else{
        id = Number(e.target.closest(".fish-card").dataset.fishId);
    }

    document.querySelector(`.fish-card[data-fish-id="${id}"]`).classList.toggle("was-caught");
    //String that will hold the value put into the toggleStatus buttons
    let buttonIcon;
    let isCaught = false;

    //If fish is caught, remove from the caughtFish array and toggle status
    if(caughtFish.includes(id)){
            caughtFish.splice(caughtFish.indexOf(id), 1);
            buttonIcon = checkSvg;
    }

    //Fish is not caught, which is then set to caught and added to the caughtFish array
    else{
        caughtFish.push(id);
        buttonIcon = xSvg;
        isCaught = true;
    }

    //Assign toggleStatus buttons with the assigned string value
    //Also updates toggleStatus button on fish card if the function is called from the fish popup window
    e.target.innerHTML = buttonIcon;
    if(e.target == document.querySelector(".fish-popup #popupStatus")){
        document.querySelector(`.fish-card[data-fish-id="${id}"] .catch-button`).innerHTML = buttonIcon;
        document.querySelector(".fish-popup button:last-of-type").classList.toggle("was-caught");
    }

    //Sort the array to keep fish ID in numerical order. Likely not needed, but a preference.
    //Count is updated.
    caughtFish.sort();
    document.querySelector("#fishCount").textContent = caughtFish.length;

    let temp = caughtFish.toString();
    localStorage.setItem("caughtFish", temp);

    // Calling this function here allows for fish to be removed from the DOM if their toggled status would remove them in a filtered search.
    // Ex: Making a fish caught while showing uncaught fish should remove the clicked fish. Calling this method here lets this happen.
    if(document.querySelector('#filtersWrapper input[name="caught"]:checked').value !== "allFish"){
        switch(document.querySelector('#filtersWrapper input[name="caught"]:checked').value){
            case "caughtOnly":
                if(!isCaught){
                    document.querySelector(`.fish-card[data-fish-id="${id}"]`).remove();

                    if(!document.querySelector(".fish-popup").classList.contains("off-screen")){
                        document.querySelector(".fish-popup").classList.toggle("off-screen");
                        document.querySelector("#menuBlur").classList.toggle("no-opacity");
                    }
                }
                break;

            case "uncaughtOnly":
                if(isCaught){
                    document.querySelector(`.fish-card[data-fish-id="${id}"]`).remove();

                    if(!document.querySelector(".fish-popup").classList.contains("off-screen")){
                        document.querySelector(".fish-popup").classList.toggle("off-screen");
                        document.querySelector("#menuBlur").classList.toggle("no-opacity");
                    }
                }
                break;
        }
    }

    if(document.querySelector("#cardList").childElementCount === 0){
        filteredSearch();
    }
}

//Function that updates DOM to show filtered fish in the card pool.
function filteredSearch(e){
    //Start by collecting the values in the filter section fields
    //Values used to query the fish that meet the selected criteria
    let statusFilter = document.querySelector('input[name="caught"]:checked').value;
    let locationFilter = document.querySelector('select[name="location"]').value;
    let seasonFilter = document.querySelector('select[name="season"]').value;
    let weatherFilter = document.querySelector('select[name="weather"]').value;
    let filteredTags = document.querySelectorAll('.checkbox-div input[type^="checkbox"]:checked');
    let tagFilter = [];

    //Converting the fishMap to an array so that filter functions can be used.
    //This makes searching based on certain conditions much easier.
    let filterArray = Array.from(fishMap);

    //Filter #1 - Catch Status
    //If yes, then checks to see if its caught or uncaught. Checks against caughtFish depending on answer.
    //If no filter is placed, the loop breaks and all fish are considered for the filtered list.
    switch(statusFilter){
        case "caughtOnly":
            filterArray = filterArray.filter(([id, fish]) => caughtFish.includes(id));
            break;

        case "uncaughtOnly":
            filterArray = filterArray.filter(([id, fish]) => !caughtFish.includes(id));
            break;

        default:
            break;
    }

    //Filter #2 - Location
    //Checks first to see if location is specified. There are three locations that have sub areas that are grouped together in filtered search.
    //If filter isn't set to one of those three, performs simple filter and returns.
    if(locationFilter != "all"){
        //Performs simple filter if not one of the three areas below
        if(locationFilter != "The Mines" && locationFilter != "Ginger Island" && locationFilter != "Sewer"){
            filterArray = filterArray.filter(([id, fish]) => fish.location.includes(locationFilter));
        }

        //These filters have sub-areas attached, which this switch case then handles the filtered search for.
        else{
            switch(locationFilter){
                case "The Mines":
                    filterArray = filterArray.filter(([id, fish]) => fish.location.includes("The Mines") || fish.location.includes("The Mines (Floor 20)") || fish.location.includes("The Mines (Floor 60)") || fish.location.includes("The Mines (Floor 100)"));
                    break;

                case "Sewer":
                    filterArray = filterArray.filter(([id, fish]) => fish.location.includes("Sewers") || fish.location.includes("Mutant Bug Lair"));
                    break;


                case "Ginger Island":
                    filterArray = filterArray.filter(([id, fish]) => fish.location.includes("Ginger Island (Ocean)") || fish.location.includes("Ginger Island (Volcano Caldera)") || fish.location.includes("Ginger Island (River)") || fish.location.includes("Ginger Island (Pirate Cove)"));
                    break;
                
                }  
        }
    }

    //Filter #3 - Season(s)
    //Begins simple filter search on array when the filter value isn't all
    //Filters for selected season.
    if(seasonFilter != "all"){
        filterArray = filterArray.filter(([id, fish]) => fish.season.includes(seasonFilter));
    }

    //Filter #4 - Weather
    //Begins simple filter search on array when the filter value isn't all
    //Filters for selected weather.
    if(weatherFilter != "all"){
        filterArray = filterArray.filter(([id, fish]) => fish.weather.includes(weatherFilter));
    }

    // Filter #5 - Tag(s)
    // Starts by checking to see if any of the checkboxes are selected, then removes fish without filters if so.
    // Then, check to see if each fish contains at least one tag that matches the set of passed tags. Filter out those who don't contain at least one requested tag.
    if(filteredTags.length > 0){
        for(let tag of filteredTags){
            tagFilter.push(tag.value);

            // Filter fish from the array that don't have tags if the user is filtering by tags.
            filterArray = filterArray.filter(([id, fish]) => fish.tags);
        }

        // Perform a filter in which fish whose tags have some / at least one of the requested filtered tags are kept in the array.
        filterArray = filterArray.filter(([id, fish]) => fish.tags.some(tag => tagFilter.includes(tag)));
    }

    //Calls loadCards to reload the DOM with fish cards matching the filtered array ID values
    loadCards(filterArray);
}

//Allows the pop-up window to close when the close window button is clicked.
document.querySelector(".fish-popup button:first-of-type").addEventListener("click", function(){
    // document.querySelector(".fish-popup").classList.add("hidden");
    document.querySelector(".fish-popup").classList.add("off-screen");
    document.querySelector("#menuBlur").classList.add("no-opacity");
});

document.querySelector("#popupStatus").addEventListener("click", toggleCatchStatus);
document.querySelector("#filters form").addEventListener("change", filteredSearch);

// Event listener that resets the filter forms and reloads all normal cards into the fish card pool.
document.querySelector("#resetButton").addEventListener("click", function(e){
    e.preventDefault();
    document.querySelector("form").reset();
    loadCards(allFishId);
});

//Wait for the DOM to load before performing goFish()
document.addEventListener("DOMContentLoaded", goFish);