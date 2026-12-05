
let saveLoadForm = document.getElementById('saveLoadForm'); // need this for the event listener and the functions near bottom

const materials = {  //Save in db
    wood: { quantity: 0, sellPrice: 1, gainPerClick: 1, income: 0},
    stone: { quantity: 0, sellPrice: 3, gainPerClick: 1, income: 0},
    minerals: {quantity: 0, sellPrice: 10, gainPerClick: 1, income: 0, chance: 2}
};

let unlockedUpgrades = ['upgrade0']; //Save these 2 in db;
let purchasedUpgrades = [];

let money = 0;  //save this in db;

let passiveIncome = 50; //do NOT save

let mineralParts = 0; //scuffed mineral percentage variable
let mineralsNeeded = 20;

//unused
let workerPrice = 100;
let maxWorkers = 0;
let freeWorkers = 0;
let deployedWorkers = new Array(2).fill(0);



const upgrades = {
    upgrade0: { name: "Get Working", description: "You are poor. Good luck.", price: 0,
         activate: function activatestuff(){
            document.getElementById('leftColumn').classList.remove('unlockable');
            document.getElementById('middleColumn').classList.remove('unlockable');
            startPassiveIncome();
        }},
    upgrade1: { name: "Sharper Axes", description: "", price: 100,
         activate: function upgrade1Activate(){
            materials['wood'].gainPerClick += 1;
        }},
    upgrade2: { name: "Professional Axes", description: "", price: 200,
         activate: function upgrade2Activate(){
            materials['wood'].gainPerClick +=2;
        }},
    upgrade3: { name: "Unlock Mines", description: "", price: 400,
         activate: function upgrade3Activate(){
            document.getElementById('stoneDisplay').classList.remove('unlockable');
            document.getElementById('mineralDisplay').classList.remove('unlockable');
            document.getElementById('stoneButton').classList.remove('unlockable');
        }},
    upgrade4: { name: "Sharper Pickaxes", description: "You've been through this before, you should really take better care of your tools", price: 200,
         activate: function upgrade4Activate(){
            materials['stone'].gainPerClick +=1;
        }},
    upgrade5: { name: "Chainsaws", description: "", price: 1000,
         activate: function upgrade5Activate(){
            materials['wood'].gainPerClick +=3;
         }},
    upgrade6: { name: "Workers", description: "Why do all the work yourself when there are chumps willing to do it for basicaly free.", price: 1000, activate: function upgrade6Activate(){;}},
    upgrade7: { name: "Prospecting Picks", description: "By taking some samples you can find mineral locations much more reliably.", price: 5000, activate: function upgrade7Activate(){materials['minerals'].chance += 5;}},
    upgrade_template: { name: "", description: "", price: 0, activate: function upgradeActivate(){;}},
}

const group_color_theme_radio = document.getElementById('plangroup');

group_color_theme_radio.addEventListener('change', (e) => {
    if(e.target.value=="dark"){
        document.documentElement.classList.add('dark');
    }
    else if(e.target.value=="light"){
        document.documentElement.classList.remove('dark');
    }
    
});

saveLoadForm.addEventListener('submit', function(event) {

    var username = document.getElementById('userstring').value;
    
    // Validate username with regex
    var usernameRegex = /^[a-zA-Z0-9_]+$/;
    
    if (!usernameRegex.test(username)) {
        alert("Username can only contain letters, numbers, and underscores");
        event.preventDefault();
        return;
    }

    if (saveLoadForm.classList.contains('save')) {
        var moneyInput = document.getElementById('moneyInput');   
        moneyInput.value = money;
    }

    if (saveLoadForm.classList.contains('load')) {
        event.preventDefault(); // Stop normal submit
          
        fetch('php/load_userdata.php?username=' + username)
        .then(response => response.text())
        .then(loadedMoney => {
        money = parseInt(loadedMoney);
        if (isNaN(money)) {
            money = 0;
            alert("User not found or no data saved");
        }
        
        updateMoneyText();
        closeSaveLoadWindow();
        //TODO: Welcome back $username label at TopDiv.
        //TODO: Check time since last logged off and calculate the appropriate resources.
        });
    }
});



function startOfGame(){
    createUpgradeDiv('upgrade0');
}

function upgradeUnlockConditions(){

    //Sharper Axes
    if(materials['wood'].quantity >= 50 && !unlockedUpgrades.includes('upgrade1'))
    {
        unlockedUpgrades.push('upgrade1');
        createUpgradeDiv('upgrade1');
    }

    //Professional Axes
    if(materials['wood'].quantity >= 200 && !unlockedUpgrades.includes('upgrade2'))
    {
        unlockedUpgrades.push('upgrade2');
        createUpgradeDiv('upgrade2')
    }

    //Unlock Mines
    if(materials['wood'].quantity >= 200 && !unlockedUpgrades.includes('upgrade3'))
    {
        unlockedUpgrades.push('upgrade3');
        createUpgradeDiv('upgrade3')
    }

    //Sharper Pickaxes
    if(materials['stone'].quantity >= 20 && !unlockedUpgrades.includes('upgrade4'))
    {
        unlockedUpgrades.push('upgrade4');
        createUpgradeDiv('upgrade4')
    }

    //Chainsaw
    if(materials['wood'].quantity >= 500 && !unlockedUpgrades.includes('upgrade5'))
    {
        unlockedUpgrades.push('upgrade5');
        createUpgradeDiv('upgrade5');
    }
}

function createUpgradeDiv(upgrade_template_name){

    let upgradeContainerDiv = document.createElement('div');
    upgradeContainerDiv.className = "upgradeContainer";
    upgradeContainerDiv.id = upgrade_template_name;
    
    
    let upgradeName = document.createElement('p');
    upgradeName.className = "upgradeName";
    upgradeName.textContent = upgrades[upgrade_template_name].name;

    let upgradeDescription = document.createElement('p');
    upgradeDescription.className = "upgradeDescription";
    upgradeDescription.textContent = upgrades[upgrade_template_name].description;

    let upgradeButtonDiv = document.createElement('div');

    let upgradeCostText = document.createElement('div');
    upgradeCostText.className = "upgradeCostText";
    upgradeCostText.textContent = "Cost: $ " + upgrades[upgrade_template_name].price;

    let upgradeButton = document.createElement('button');
    upgradeButton.className = "upgradeButton";
    upgradeButton.onclick = function() { buyUpgrade(upgrade_template_name); }
    upgradeButton.textContent = "Unlock";

    upgradeButtonDiv.appendChild(upgradeCostText);
    upgradeButtonDiv.appendChild(upgradeButton);


    upgradeContainerDiv.appendChild(upgradeName);
    upgradeContainerDiv.appendChild(upgradeDescription);
    upgradeContainerDiv.appendChild(upgradeButtonDiv);


    document.getElementById('rightColumn').appendChild(upgradeContainerDiv);
   //<div class="upgradeContainer">
   //<p class="upgradeName">Upgrade 1</p>
   //<p class="upgradeDescription">This upgrade does so much its crazy</p>
   //<button class="upgradeButton">Unlock</button>

}
function buyUpgrade(upgrade_template_name){

    let upgrade = upgrades[upgrade_template_name];

    if(money>= upgrade.price)
    {
        money-=upgrade.price;
        updateMoneyText();
        upgrade.activate();
        if(!purchasedUpgrades.includes(upgrade_template_name))
        {
            purchasedUpgrades.push(upgrade_template_name);
        }
    }
    document.getElementById(upgrade_template_name).remove();
}

function startPassiveIncome() {
    setInterval(() => {
        money += passiveIncome;
        updateMoneyText();
        upgradeUnlockConditions();
    }, 3000); //3 seconds
}

function openSaveWindow(){  
    saveLoadForm.classList.remove('hidden');
    saveLoadForm.classList.remove('load');
    saveLoadForm.classList.add('save');

    saveLoadForm.method = "POST";
    saveLoadForm.action = "php/save_userdata.php";
}
function openLoadWindow(){  
    saveLoadForm.classList.remove('hidden');
    saveLoadForm.classList.remove('save');
    saveLoadForm.classList.add('load');

    saveLoadForm.method = "GET";
    saveLoadForm.action = "php/load_userdata.php";
}
function closeSaveLoadWindow(){
    saveLoadForm.classList.add('hidden');
}
function updateResourcesText()
{
    document.getElementById('wood-amount').textContent = materials['wood'].quantity;
    document.getElementById('stone-amount').textContent = materials['stone'].quantity;
    document.getElementById('minerals-amount').textContent = materials['minerals'].quantity;
}
function updateMoneyText()
{
    document.getElementById('money-amount').textContent = money;
}

function buttonGetMaterial(material) {
    materials[material].quantity += materials[material].gainPerClick;
    if(material == 'stone')
        {
            mineralParts++;
            if(mineralParts >= mineralsNeeded)
            {
                materials['minerals'].quantity += materials['minerals'].gainPerClick;
                mineralParts = 0;
            }
        }
    updateResourcesText();
}

function buttonSellOne(material){
    if(materials[material].quantity > 0)
    {
        money += materials[material].sellPrice;
        materials[material].quantity -= 1;
        updateResourcesText();
        updateMoneyText();
    }
}
function buttonSellAll(material){
    money += materials[material].sellPrice * materials[material].quantity;
    materials[material].quantity = 0;
    updateResourcesText();
    updateMoneyText();
}
function buttonSellCustom(material, value){
    let i = 0;
    while(materials[material].quantity > 0 || i!=value){
        money += materials[material].sellPrice;
        materials[material].quantity -= 1;
        i++;
    }
    updateResourcesText();
    updateMoneyText();
}
function buttonBuyWorker(){
    workerPrice *= 2;
    maxWorkers += 1;
    freeWorkers += 1;
    Document.getElementById('free-workers').textContent = freeWorkers;
    Document.getElementById('max-workers').textContent = maxWorkers;
}




//TODO: Refactor the worker sending functions to take a location as a parameter
function buttonWorkerSendForest() {
    if(freeWorkers > 0){
        freeWorkers -=1;
        deployedWorkers[0] +=1;
    }
     Document.getElementById('free-workers').textContent = freeWorkers;
    //update the text
}
function buttonWorkerReturnForest() {
    if(deployedWorkers[0] > 0){
        freeWorkers +=1;
        deployedWorkers[0] -=1;
    }
     Document.getElementById('free-workers').textContent = freeWorkers;
    //update the text
}
function buttonWorkerSendMine() {
    if(freeWorkers > 0){
        freeWorkers -=1;
        deployedWorkers[1] +=1;
    }
     Document.getElementById('free-workers').textContent = freeWorkers;
    //update the text
}
function buttonWorkerReturnMine() {
    if(deployedWorkers[1] > 0){
        freeWorkers +=1;
        deployedWorkers[1] -=1;
    }
     Document.getElementById('free-workers').textContent = freeWorkers;
    //update the text
}

startOfGame();

document.querySelectorAll('input[name="theme"]').forEach(radio => {
  radio.addEventListener('change', function() {
    if (this.checked) {
      applyUpgradeType(this.value);
    }
  });
});
