local bridge = {}
local ESX = exports["es_extended"]:getSharedObject()
local peds = lib.load("client.modules.peds")

function bridge.getDeathModule()
    print("^2[ND_Ambulance] Loading ESX Legacy Death Module")
    
    -- Load original death module first
    lib.load("client.modules.death")
    
    -- ESX Death Detection über Health monitoring (da esx:onPlayerDeath nicht immer zuverlässig)
    CreateThread(function()
        local wasAlive = true
        local lastHealth = GetEntityHealth(cache.ped)
        
        while true do
            Wait(500)
            
            if not cache.ped or cache.ped == 0 then goto continue end
            
            local health = GetEntityHealth(cache.ped)
            local isDead = health <= 100 or IsPedDeadOrDying(cache.ped, true)
            
            -- Death Detection
            if wasAlive and isDead then
                wasAlive = false
                print("^1[ND_Ambulance] Death detected - health:", health)
                
                Wait(2000) -- Wait for ESX processing
                
                local killerEntity = GetPedSourceOfDeath(cache.ped)
                local deathCause = GetPedCauseOfDeath(cache.ped)
                local killerClientId = NetworkGetPlayerIndexFromPed(killerEntity)
                local killerServerId = killerClientId and GetPlayerServerId(killerClientId) or nil
                
                local info = {
                    deathCause = deathCause,
                    killerServerId = killerServerId,
                    killerClientId = killerClientId,
                    damagedBones = getBodyDamage() or {}
                }
                
                print("^1[ND_Ambulance] Triggering death event:", json.encode(info))
                TriggerEvent("ND_Ambulance:playerEliminated", info)
                TriggerServerEvent("ND_Ambulance:playerEliminated", info)
                
            elseif not isDead and not wasAlive then
                wasAlive = true
                print("^2[ND_Ambulance] Player revived")
            end
            
            ::continue::
            lastHealth = health
        end
    end)
end

function bridge.hasJobs(jobs)
    local player = ESX.GetPlayerData()
    if not player or not player.job then return false end
    return lib.table.contains(jobs, player.job.name)
end

function bridge.notify(data)
    if data.type == "inform" then
        data.type = "info"
    end

    ESX.ShowNotification(data.description or data.title, data.type or "info", data.duration or 5000)
end

function bridge.createAiPed(info)
    peds.createAiPed(info)
end

function bridge.isDead()
    local player = ESX.GetPlayerData()
    if not player then 
        return LocalPlayer.state.dead or false
    end
    
    -- ✅ Check für String values statt boolean
    if player.metadata and player.metadata.isDead then
        local esxDead = player.metadata.isDead
        -- Check für verschiedene "dead" values
        return esxDead == true or esxDead == "eliminated" or esxDead == "dead" or esxDead == "knocked"
    end
    
    -- Fallback to local state
    return LocalPlayer.state.dead or false
end

return bridge