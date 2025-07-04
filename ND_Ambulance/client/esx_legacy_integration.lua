if GetResourceState("es_extended"):find("start") then
    print("^2[ND_Ambulance] ESX Legacy Integration loaded")
    
    -- Flag to prevent conflicts
    local esxIntegrationActive = true
    
    -- ESX Death Event Handler
    AddEventHandler('esx:onPlayerDeath', function(data)
        print("^3[ND_Ambulance] ESX Death Event received:", json.encode(data))
        
        Wait(1000) -- Wait for ESX processing
        
        -- Create death info for ND_Ambulance
        local info = {
            deathCause = data.killerWeapon or data.deathCause or 0,
            killerServerId = data.killerServerId,
            killerClientId = data.killerClientId,
            damagedBones = {} -- Will be populated by damage system
        }
        
        print("^1[ND_Ambulance] Triggering death state from ESX event")
        
        -- Trigger ND_Ambulance death system using event instead of direct function call
        TriggerEvent("ND_Ambulance:playerEliminated", info)
        TriggerServerEvent("ND_Ambulance:playerEliminated", info)
    end)
    
    -- ESX Player Loaded Event
    RegisterNetEvent('esx:playerLoaded', function(xPlayer, isNew, skin)
        print("^3[ND_Ambulance] ESX Player loaded, checking death status...")
        
        Wait(3000) -- Wait for everything to load
        
        -- Check if player was dead before disconnect
        local playerData = ESX.GetPlayerData()
        if playerData and playerData.metadata and playerData.metadata.isDead then
            print("^1[ND_Ambulance] Player was dead, restoring death state...")
            
            -- Trigger death state restoration
            local info = {
                deathCause = 0,
                killerServerId = nil,
                killerClientId = nil,
                damagedBones = {}
            }
            
            TriggerEvent("ND_Ambulance:playerEliminated", info)
            TriggerServerEvent("ND_Ambulance:playerEliminated", info)
        end
    end)
    
    -- ESX Spawn Handler
    AddEventHandler('esx:onPlayerSpawn', function()
        print("^2[ND_Ambulance] Player spawned - death state should be cleared")
    end)
    
    -- Manual Test Commands
    RegisterCommand("nddeath", function()
        print("^1[ND_Ambulance] Manual death test...")
        
        -- Use the event system instead of direct function call
        local info = {
            deathCause = 0,
            killerServerId = nil,
            killerClientId = nil,
            damagedBones = {}
        }
        
        TriggerEvent("ND_Ambulance:playerEliminated", info)
    end, false)
    
    RegisterCommand("ndrevive", function()
        print("^2[ND_Ambulance] Manual revive test...")
        TriggerEvent("ND:revivePlayer")
    end, false)
    
    RegisterCommand("checkstatus", function()
        local playerData = ESX.GetPlayerData()
        local esxDead = playerData?.metadata?.isDead or false
        local localDead = LocalPlayer.state.dead or false
        local health = GetEntityHealth(cache.ped)
        
        print("^3=== DEATH STATUS CHECK ===")
        print("^3ESX Dead:", esxDead)
        print("^3Local Dead:", localDead) 
        print("^3Health:", health)
        print("^3ND Death State:", deathState or "none")
        print("^3=========================")
    end, false)
    
    -- Disable ESX Ambulance Job interference
    if GetResourceState("esx_ambulancejob"):find("start") then
        print("^3[ND_Ambulance] ESX Ambulance Job detected - preventing conflicts...")
        
        -- Override ESX ambulance death events
        RegisterNetEvent('esx_ambulancejob:setDeathStatus', function()
            -- Prevent ESX ambulance from interfering
            print("^3[ND_Ambulance] Blocked ESX ambulance death event")
            return
        end)
    end
    
else
    print("^3[ND_Ambulance] ESX not detected, using standard death system")
    
    -- Fallback test command for non-ESX
    RegisterCommand("nddeath", function()
        print("^1[ND_Ambulance] Manual death test (non-ESX)...")
        
        if setDeathState then
            setDeathState("knocked")
        else
            print("^1[ND_Ambulance] setDeathState function not available")
        end
    end, false)
end
