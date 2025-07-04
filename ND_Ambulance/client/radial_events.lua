-- client/radial_events.lua
-- Events für Synapse Radialmenu Integration mit Verfügbarkeits-Checks

-- Helper Funktionen für Checks
local function getClosestDeadPlayer()
    local coords = GetEntityCoords(cache.ped)
    local targetPlayer = lib.getClosestPlayer(coords, 3.0, false)
    if targetPlayer then
        local targetSrc = GetPlayerServerId(targetPlayer)
        local state = Player(targetSrc).state
        if state.isDead or state.knockedout then
            return targetPlayer, targetSrc, state
        end
    end
    return nil
end

local function getClosestAlivePlayer()
    local coords = GetEntityCoords(cache.ped)
    local targetPlayer = lib.getClosestPlayer(coords, 3.0, false)
    if targetPlayer then
        local targetSrc = GetPlayerServerId(targetPlayer)
        local state = Player(targetSrc).state
        if not state.isDead and not state.knockedout then
            return targetPlayer, targetSrc, state
        end
    end
    return nil
end

local function getClosestMedbag()
    local coords = GetEntityCoords(cache.ped)
    local medbag = GetClosestObjectOfType(coords.x, coords.y, coords.z, 3.0, `xm_prop_x17_bag_med_01a`, false, false, false)
    return DoesEntityExist(medbag) and medbag or nil
end

local function getClosestDefibrillator()
    local coords = GetEntityCoords(cache.ped)
    local defib = GetClosestObjectOfType(coords.x, coords.y, coords.z, 5.0, `lifepak15`, false, false, false)
    return DoesEntityExist(defib) and defib or nil
end

local function getClosestStretcher()
    local coords = GetEntityCoords(cache.ped)
    local stretcherModels = require("data.stretchers")
    
    for i=1, #stretcherModels do
        local model = stretcherModels[i]
        
        -- Raised stretcher
        local raised = GetClosestObjectOfType(coords.x, coords.y, coords.z, 4.0, GetHashKey(model), false, false, false)
        if DoesEntityExist(raised) then
            return raised
        end
        
        -- Lowered stretcher
        local lowered = GetClosestObjectOfType(coords.x, coords.y, coords.z, 4.0, GetHashKey("lowered"..model), false, false, false)
        if DoesEntityExist(lowered) then
            return lowered
        end
    end
    
    return nil
end

local function getClosestAmbulance()
    local coords = GetEntityCoords(cache.ped)
    local veh = lib.getClosestVehicle(coords, 5.0, true)
    if veh and DoesEntityExist(veh) then
        local model = GetEntityModel(veh)
        if model == `ambulance` or model == `emsswift` then
            return veh
        end
    end
    return nil
end

local function isNearHospital()
    local coords = GetEntityCoords(cache.ped)
    local data_death = require("data.death")
    for i=1, #data_death.hospitalPeds do
        local pedCoords = data_death.hospitalPeds[i]
        if #(coords - pedCoords.xyz) < 5.0 then
            return true
        end
    end
    return false
end

-- EMS Actions Events
RegisterNetEvent("ND_Ambulance:checkInjuries", function()
    local targetPlayer, targetSrc, state = getClosestDeadPlayer()
    if not targetPlayer then
        -- Probiere auch lebende Spieler (für EMS Job)
        targetPlayer, targetSrc, state = getClosestAlivePlayer()
        if not targetPlayer then
            return Bridge.notify({
                title = "Fehler",
                description = "Kein Spieler in der Nähe gefunden",
                type = "error"
            })
        end
    end
    
    CheckPlayerInjuries(targetSrc)
end)

RegisterNetEvent("ND_Ambulance:performCPR", function()
    local targetPlayer, targetSrc, state = getClosestDeadPlayer()
    if not targetPlayer then
        return Bridge.notify({
            title = "Fehler",
            description = "Kein bewusstloser Spieler in der Nähe",
            type = "error"
        })
    end
    
    if state.isDead ~= "eliminated" then
        return Bridge.notify({
            title = "Fehler", 
            description = "Spieler ist nicht tot - CPR nicht möglich",
            type = "error"
        })
    end
    
    local targetPed = GetPlayerPed(targetPlayer)
    lib.requestAnimDict("mini@cpr@char_a@cpr_str")
    local coords = GetOffsetFromEntityInWorldCoords(targetPed, 0.7, -0.4, 0.0)
    local found, ground = GetGroundZFor_3dCoord(coords.x, coords.y, coords.z, false)
    SetEntityCoords(cache.ped, coords.x, coords.y, found and ground or coords.z)
    
    TriggerServerEvent("ND_Ambulance:startCpr", targetSrc)
end)

RegisterNetEvent("ND_Ambulance:useDefibrillator", function()
    local defib = getClosestDefibrillator()
    if not defib then
        return Bridge.notify({
            title = "Fehler",
            description = "Kein Defibrillator in der Nähe",
            type = "error"
        })
    end
    
    local targetPlayer, targetSrc, state = getClosestDeadPlayer()
    if not targetPlayer then
        return Bridge.notify({
            title = "Fehler",
            description = "Kein bewusstloser Spieler in der Nähe",
            type = "error"
        })
    end
    
    if state.isDead ~= "eliminated" then
        return Bridge.notify({
            title = "Fehler",
            description = "Spieler ist nicht tot - Defibrillator nicht möglich", 
            type = "error"
        })
    end
    
    -- Defibrillator Logik
    if not lib.progressBar({
        duration = 3000,
        label = "Ready?",
        useWhileDead = false,
        canCancel = true,
        disable = { car = true }
    }) then return end

    if not lib.skillCheck("medium") then
        return Bridge.notify({
            title = "Defibrillator: unsuccessful",
            description = "Defibrillator check failed.",
            type = "error",
        })
    end

    TriggerServerEvent("ND_Ambulance:successDefib", targetSrc)
end)

RegisterNetEvent("ND_Ambulance:carryPlayer", function()
    local targetPlayer, targetSrc, state = getClosestDeadPlayer()
    if not targetPlayer then
        return Bridge.notify({
            title = "Fehler",
            description = "Kein bewusstloser Spieler in der Nähe",
            type = "error"
        })
    end
    
    carryNearbyPlayer() -- Original Funktion
end)

RegisterNetEvent("ND_Ambulance:searchPlayer", function()
    local targetPlayer, targetSrc, state = getClosestDeadPlayer()
    if not targetPlayer then
        return Bridge.notify({
            title = "Fehler", 
            description = "Kein bewusstloser Spieler in der Nähe",
            type = "error"
        })
    end
    
    exports.ox_inventory:openInventory("player", targetSrc)
end)

RegisterNetEvent("ND_Ambulance:checkVitals", function()
    local defib = getClosestDefibrillator()
    if not defib then
        return Bridge.notify({
            title = "Fehler",
            description = "Kein Defibrillator in der Nähe",
            type = "error"
        })
    end
    
    local targetPlayer, targetSrc, state = getClosestDeadPlayer()
    if not targetPlayer then
        return Bridge.notify({
            title = "Fehler",
            description = "Kein Spieler in der Nähe",
            type = "error"
        })
    end
    
    local deathState = state.isDead
    if state.knockedout then
        Bridge.notify({
            title = "Vital signs",
            description = "Patient unconscious. Vital signs stable. Appears to have been knocked out.",
            type = "inform",
            duration = 8000
        })
    elseif deathState == "knocked" then
        Bridge.notify({
            title = "Vital signs",
            description = "Patient unconscious. Vital signs stable. Appears to have sustained significant injuries.",
            type = "inform", 
            duration = 8000
        })
    elseif deathState == "eliminated" then
        local timeSinceDeath = state.timeSinceDeath
        if GetCloudTimeAsInt()-timeSinceDeath < 30 then
            Bridge.notify({
                title = "Vital signs",
                description = "No pulse detected. Initiate life-saving measures & transport to medical facility recommended.",
                type = "inform",
                duration = 8000
            })
        else
            Bridge.notify({
                title = "Vital signs", 
                description = "No pulse detected. Patient deceased. Life-saving measures ineffective.",
                type = "inform",
                duration = 8000
            })
        end
    end
end)

-- Medical Treatment Events
RegisterNetEvent("ND_Ambulance:useGauze", function()
    local item = exports.ox_inventory:Search("count", "gauze")
    if item == 0 then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Verbände im Inventar",
            type = "error"
        })
    end
    
    local targetPlayer, targetSrc, state = getClosestDeadPlayer()
    if not targetPlayer then
        -- Probiere auch lebende Spieler
        targetPlayer, targetSrc, state = getClosestAlivePlayer()
        if not targetPlayer then
            return Bridge.notify({
                title = "Fehler",
                description = "Kein Spieler in der Nähe",
                type = "error"
            })
        end
    end
    
    TriggerServerEvent("ND_Ambulance:useOnNearby", targetSrc, "bleeding")
end)

RegisterNetEvent("ND_Ambulance:useBurnDressing", function()
    local item = exports.ox_inventory:Search("count", "burndressing")
    if item == 0 then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Brandverbände im Inventar",
            type = "error"
        })
    end
    
    local targetPlayer, targetSrc, state = getClosestDeadPlayer()
    if not targetPlayer then
        targetPlayer, targetSrc, state = getClosestAlivePlayer()
        if not targetPlayer then
            return Bridge.notify({
                title = "Fehler",
                description = "Kein Spieler in der Nähe",
                type = "error"
            })
        end
    end
    
    TriggerServerEvent("ND_Ambulance:useOnNearby", targetSrc, "burn")
end)

RegisterNetEvent("ND_Ambulance:useSplint", function()
    local item = exports.ox_inventory:Search("count", "splint")
    if item == 0 then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Schienen im Inventar",
            type = "error"
        })
    end
    
    local targetPlayer, targetSrc, state = getClosestDeadPlayer()
    if not targetPlayer then
        targetPlayer, targetSrc, state = getClosestAlivePlayer()
        if not targetPlayer then
            return Bridge.notify({
                title = "Fehler",
                description = "Kein Spieler in der Nähe",
                type = "error"
            })
        end
    end
    
    TriggerServerEvent("ND_Ambulance:useOnNearby", targetSrc, "fracture")
end)

RegisterNetEvent("ND_Ambulance:useTourniquet", function()
    local item = exports.ox_inventory:Search("count", "tourniquet")
    if item == 0 then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Tourniquets im Inventar",
            type = "error"
        })
    end
    
    local targetPlayer, targetSrc, state = getClosestDeadPlayer()
    if not targetPlayer then
        targetPlayer, targetSrc, state = getClosestAlivePlayer()
        if not targetPlayer then
            return Bridge.notify({
                title = "Fehler",
                description = "Kein Spieler in der Nähe",
                type = "error"
            })
        end
    end
    
    TriggerServerEvent("ND_Ambulance:useOnNearby", targetSrc, "bleeding")
end)

-- Equipment Events
RegisterNetEvent("ND_Ambulance:deployMedbag", function()
    local item = exports.ox_inventory:Search("count", "medbag")
    if item == 0 then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Medbag im Inventar",
            type = "error"
        })
    end
    
    exports.ox_inventory:useItem({name = "medbag"})
end)

RegisterNetEvent("ND_Ambulance:deployDefib", function()
    local item = exports.ox_inventory:Search("count", "defib")
    if item == 0 then
        return Bridge.notify({
            title = "Fehler",
            description = "Kein Defibrillator im Inventar",
            type = "error"
        })
    end
    
    exports.ox_inventory:useItem({name = "defib"})
end)

RegisterNetEvent("ND_Ambulance:createStretcher", function()
    local item = exports.ox_inventory:Search("count", "stretcher")
    if item == 0 then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Trage im Inventar",
            type = "error"
        })
    end
    
    exports.ox_inventory:useItem({name = "stretcher"})
end)

RegisterNetEvent("ND_Ambulance:openMedbag", function()
    local medbag = getClosestMedbag()
    if not medbag then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Medbag in der Nähe",
            type = "error"
        })
    end
    
    local state = Entity(medbag).state
    local stash = state.stashId
    if stash then
        exports.ox_inventory:openInventory("stash", stash)
    else
        Bridge.notify({
            title = "Fehler",
            description = "Medbag kann nicht geöffnet werden",
            type = "error"
        })
    end
end)

RegisterNetEvent("ND_Ambulance:pickupDefib", function()
    local defib = getClosestDefibrillator()
    if not defib then
        return Bridge.notify({
            title = "Fehler",
            description = "Kein Defibrillator in der Nähe",
            type = "error"
        })
    end
    
    TriggerServerEvent("ND_Ambulance:pickupDefib")
end)

RegisterNetEvent("ND_Ambulance:pickupMedbag", function()
    local medbag = getClosestMedbag()
    if not medbag then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Medbag in der Nähe",
            type = "error"
        })
    end
    
    TriggerServerEvent("ND_Ambulance:pickupBag", ObjToNet(medbag))
end)

-- Stretcher Events
RegisterNetEvent("ND_Ambulance:moveStretcher", function()
    local stretcher = getClosestStretcher()
    if not stretcher then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Trage in der Nähe",
            type = "error"
        })
    end
    
    local playerState = Player(cache.serverId).state
    playerState:set("movingStretcher", NetworkGetNetworkIdFromEntity(stretcher), true)
end)

RegisterNetEvent("ND_Ambulance:raiseStretcher", function()
    local stretcher = getClosestStretcher()
    if not stretcher then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Trage in der Nähe",
            type = "error"
        })
    end
    
    lib.callback("ND_Ambulance:changeStretcher", nil, function(netId)
        if NetworkDoesEntityExistWithNetworkId(netId) then
            PlaceObjectOnGroundProperly(NetToObj(netId))
        end
    end, NetworkGetNetworkIdFromEntity(stretcher), false)
end)

RegisterNetEvent("ND_Ambulance:lowerStretcher", function()
    local stretcher = getClosestStretcher()
    if not stretcher then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Trage in der Nähe",
            type = "error"
        })
    end
    
    lib.callback("ND_Ambulance:changeStretcher", nil, function(netId)
        if NetworkDoesEntityExistWithNetworkId(netId) then
            PlaceObjectOnGroundProperly(NetToObj(netId))
        end
    end, NetworkGetNetworkIdFromEntity(stretcher), true)
end)

RegisterNetEvent("ND_Ambulance:putOnStretcher", function()
    local stretcher = getClosestStretcher()
    if not stretcher then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Trage in der Nähe",
            type = "error"
        })
    end
    
    local targetPlayer, targetSrc, state = getClosestDeadPlayer()
    if not targetPlayer then
        return Bridge.notify({
            title = "Fehler",
            description = "Kein bewusstloser Spieler in der Nähe",
            type = "error"
        })
    end
    
    TriggerServerEvent("ND_Ambulance:placePedOnStretcher", targetSrc, ObjToNet(stretcher))
end)

RegisterNetEvent("ND_Ambulance:removeFromStretcher", function()
    local stretcher = getClosestStretcher()
    if not stretcher then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Trage in der Nähe",
            type = "error"
        })
    end
    
    local state = Entity(stretcher).state
    if not state.ambulanceStretcherPlayer then
        return Bridge.notify({
            title = "Fehler",
            description = "Kein Patient auf der Trage",
            type = "error"
        })
    end
    
    TriggerServerEvent("ND_Ambulance:removePlayerFromStretcher", ObjToNet(stretcher))
end)

-- Ambulance Events
RegisterNetEvent("ND_Ambulance:attachStretcher", function()
    local ambulance = getClosestAmbulance()
    if not ambulance then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Ambulanz in der Nähe",
            type = "error"
        })
    end
    
    local playerState = Player(cache.serverId).state
    if not playerState.movingStretcher then
        return Bridge.notify({
            title = "Fehler",
            description = "Du bewegst keine Trage",
            type = "error"
        })
    end
    
    local vehState = Entity(ambulance).state
    if vehState.hasStretcher then
        return Bridge.notify({
            title = "Fehler",
            description = "Ambulanz hat bereits eine Trage",
            type = "error"
        })
    end
    
    TriggerServerEvent("ND_Ambulance:attachStretcher", NetworkGetNetworkIdFromEntity(ambulance))
end)

RegisterNetEvent("ND_Ambulance:detachStretcher", function()
    local ambulance = getClosestAmbulance()
    if not ambulance then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Ambulanz in der Nähe",
            type = "error"
        })
    end
    
    local vehState = Entity(ambulance).state
    if not vehState.hasStretcher then
        return Bridge.notify({
            title = "Fehler",
            description = "Ambulanz hat keine Trage",
            type = "error"
        })
    end
    
    local playerState = Player(cache.serverId).state
    if playerState.movingStretcher then
        return Bridge.notify({
            title = "Fehler",
            description = "Du bewegst bereits eine Trage",
            type = "error"
        })
    end
    
    TriggerServerEvent("ND_Ambulance:detachStretcher", NetworkGetNetworkIdFromEntity(ambulance))
end)

-- Hospital Events
RegisterNetEvent("ND_Ambulance:treatSelf", function()
    if not isNearHospital() then
        return Bridge.notify({
            title = "Fehler",
            description = "Du bist nicht in der Nähe eines Krankenhauses",
            type = "error"
        })
    end
    
    TriggerServerEvent("ND_Ambulance:treatSelf")
end)

RegisterNetEvent("ND_Ambulance:treatPatient", function()
    if not isNearHospital() then
        return Bridge.notify({
            title = "Fehler",
            description = "Du bist nicht in der Nähe eines Krankenhauses",
            type = "error"
        })
    end
    
    local state = Player(cache.serverId).state
    local carry = state.ambulanceCarry

    if carry and type(carry) == "number" then
        local targetState = Player(carry).state
        if not targetState.isDead then
            return Bridge.notify({
                title = "Fehler",
                description = "Diese Person ist nicht schwer verletzt",
                type = "error"
            })
        end
        TriggerServerEvent("ND_Ambulance:treatPatient", carry)
    elseif state.movingStretcher then
        local coords = GetEntityCoords(cache.ped)
        local stretcher = GetNearestStretcher(coords)
        if not stretcher or not DoesEntityExist(stretcher) then
            return Bridge.notify({
                title = "Fehler",
                description = "Keine Trage in der Nähe gefunden",
                type = "error"
            })
        end

        local stretcherState = Entity(stretcher).state
        if not stretcherState.ambulanceStretcherPlayer then
            return Bridge.notify({
                title = "Fehler",
                description = "Kein Patient auf der Trage",
                type = "error"
            })
        end

        TriggerServerEvent("ND_Ambulance:treatPatient", stretcherState.ambulanceStretcherPlayer, state.movingStretcher)
    else
        return Bridge.notify({
            title = "Fehler",
            description = "Kein Patient gefunden (trage einen Spieler oder bringe eine Trage mit Patient)",
            type = "error"
        })
    end
end)



-- Distress Signal Event (für alle Spieler)
RegisterNetEvent("ND_Ambulance:sendDistressSignal", function()
    local coords = GetEntityCoords(cache.ped)
    local zoneName = GetLabelText(GetNameOfZone(coords.x, coords.y, coords.z))
    local street = GetStreetNameFromHashKey(GetStreetNameAtCoord(coords.x, coords.y, coords.z))
    
    local function getPlayerPostal()
        if GetResourceState("ModernHUD") == "started" then
            return exports["ModernHUD"]:getPostal()
        elseif GetResourceState("nearest-postal") == "started" then
            return exports["nearest-postal"]:getPostal()
        end
    end
    
    local postal = getPlayerPostal()
    local location = postal and ("%s %s (%s)"):format(street, zoneName, postal) or ("%s %s"):format(street, zoneName)
    
    TriggerServerEvent("ND_Ambulance:sendSignal", location, coords)
    
    Bridge.notify({
        title = "Notsignal gesendet",
        description = "Hilfe ist unterwegs!",
        type = "success",
        duration = 5000
    })
end)

-- Zusätzliche Events für Revive Funktionen (Death Menu)
RegisterNetEvent("ND_Ambulance:revive", function()
    local targetPlayer, targetSrc, state = getClosestDeadPlayer()
    if not targetPlayer then
        return Bridge.notify({
            title = "Fehler",
            description = "Kein bewusstloser Spieler in der Nähe",
            type = "error"
        })
    end
    
    TriggerServerEvent("ND_Ambulance:revivePlayer", targetSrc)
end)

RegisterNetEvent("ND_Ambulance:startCPR", function()
    -- Gleich wie performCPR für Death Menu
    TriggerEvent("ND_Ambulance:performCPR")
end)

RegisterNetEvent("ND_Ambulance:useDefib", function()
    -- Gleich wie useDefibrillator für Death Menu
    TriggerEvent("ND_Ambulance:useDefibrillator")
end)

RegisterNetEvent("ND_Ambulance:stopMovingStretcher", function()
    local playerState = Player(cache.serverId).state
    
    if not playerState.movingStretcher then
        return Bridge.notify({
            title = "Fehler",
            description = "Du bewegst keine Trage",
            type = "error"
        })
    end
    
    -- Stoppe das Bewegen der Trage
    playerState:set("movingStretcher", nil, true)
    
    Bridge.notify({
        title = "Trage losgelassen",
        description = "Du hast die Trage losgelassen",
        type = "success"
    })
end)


RegisterNetEvent("ND_Ambulance:pickupStretcher", function()
    local stretcher = getClosestStretcher()
    if not stretcher then
        return Bridge.notify({
            title = "Fehler",
            description = "Keine Trage in der Nähe",
            type = "error"
        })
    end
    
    -- Animation
    lib.requestAnimDict("anim@mp_snowball")
    TaskPlayAnim(cache.ped, "anim@mp_snowball", "pickup_snowball", 2.0, 8.0, 1000, 32, 0, false, false, false)
    
    Wait(500)
    
    -- Server Event mit Stretcher NetId
    TriggerServerEvent("ND_Ambulance:pickupStretcherServer", ObjToNet(stretcher))
end)