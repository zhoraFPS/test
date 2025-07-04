local ESX = exports["es_extended"]:getSharedObject()

-- Direkte ESX Functions ohne Bridge
Bridge = {}

if lib.context == "client" then
    -- CLIENT SIDE ESX FUNCTIONS

    function Bridge.hasJobs(jobs)
        local player = ESX.GetPlayerData()
        if not player or not player.job then return false end
        return lib.table.contains(jobs, player.job.name)
    end

    function Bridge.notify(data)
        if data.type == "inform" then data.type = "info" end
        ESX.ShowNotification(data.description or data.title, data.type or "info", data.duration or 5000)
    end

    function Bridge.createAiPed(info)
        local peds = lib.load("client.modules.peds")
        peds.createAiPed(info)
    end

    function Bridge.isDead()
        -- Check local states first (more reliable)
        if LocalPlayer.state.dead or deathState then
            return true
        end

        -- Check ESX as backup
        local player = ESX.GetPlayerData()
        if player and player.metadata and player.metadata.isDead then
            local esxDead = player.metadata.isDead
            return esxDead == true or esxDead == "eliminated" or esxDead == "dead" or esxDead == "knocked"
        end

        return false
    end

    function Bridge.getDeathModule()
        lib.load("client.modules.death")

        -- ESX Death Detection
        CreateThread(function()
            local wasAlive = true

            while true do
                Wait(500)

                if not cache.ped or cache.ped == 0 then goto continue end

                local health = GetEntityHealth(cache.ped)
                local isDead = health <= 100 or IsPedDeadOrDying(cache.ped, true)

                if wasAlive and isDead then
                    wasAlive = false
                    print("^1[ND_Ambulance] Death detected - health:", health)

                    Wait(2000)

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

                    TriggerEvent("ND_Ambulance:playerEliminated", info)
                    TriggerServerEvent("ND_Ambulance:playerEliminated", info)
                elseif not isDead and not wasAlive then
                    wasAlive = true
                    print("^2[ND_Ambulance] Player revived")
                end

                ::continue::
            end
        end)
    end
else
    -- SERVER SIDE ESX FUNCTIONS

    function Bridge.getPlayer(src)
        return ESX.GetPlayerFromId(src)
    end

    function Bridge.notify(src, data)
        if data.type == "inform" then data.type = "info" end
        local xPlayer = ESX.GetPlayerFromId(src)
        if xPlayer then
            xPlayer.showNotification(data.description or data.title, data.type or "info", data.duration or 5000)
        end
    end

    function Bridge.hasMoney(src, amount)
        local xPlayer = ESX.GetPlayerFromId(src)
        if not xPlayer then return false end

        local bank = xPlayer.getAccount("bank").money
        local cash = xPlayer.getAccount("money").money
        return (bank >= amount or cash >= amount)
    end

    function Bridge.deductMoney(src, amount)
        local xPlayer = ESX.GetPlayerFromId(src)
        if not xPlayer then return end

        local bank = xPlayer.getAccount("bank").money
        local cash = xPlayer.getAccount("money").money

        if bank >= amount then
            xPlayer.removeAccountMoney("bank", amount, "Hospital bill")
        elseif cash >= amount then
            xPlayer.removeAccountMoney("money", amount, "Hospital bill")
        end
    end

    function Bridge.revivePlayer(src)
        local xPlayer = ESX.GetPlayerFromId(src)
        if not xPlayer then return end

        -- ESX metadata reset
        pcall(function()
            xPlayer.setMeta("isDead", false)
            xPlayer.setMeta("deathTime", false)
        end)

        -- WICHTIG: Reset player states
        local player = Player(src)
        player.state:set("isDead", false, true)
        player.state:set("dead", false, true)
        player.state:set("invBusy", false, true)

        -- Trigger client revive
        TriggerClientEvent("ND_Ambulance:revivePlayer", src)

        -- Force ox_inventory refresh
        CreateThread(function()
            Wait(2000)
            -- Double reset für ox_inventory
            player.state:set("invBusy", false, true)
            player.state:set("dead", false, true)
            print("^2[ND_Ambulance] Force reset inventory for player", src)
        end)

        print("^2[ND_Ambulance] Server revive completed for player", src)
    end

    function Bridge.setDeadMetadata(src)
        local xPlayer = ESX.GetPlayerFromId(src)
        if not xPlayer then return end

        -- ESX metadata mit error handling
        pcall(function()
            xPlayer.setMeta("isDead", "eliminated")
            xPlayer.setMeta("deathTime", os.time())
        end)

        print("^2[ND_Ambulance] Set death metadata for player", src)
    end

    -- ESX Revive Command
    lib.addCommand("revive", {
        help = "Admin command, revive a player.",
        restricted = "group.admin",
        params = {
            {
                name = "target",
                type = "playerId",
                help = "Target player's server id",
                optional = true
            }
        }
    }, function(src, args, raw)
        local target = tonumber(args.target) or src

        local xPlayer = ESX.GetPlayerFromId(target)
        if not xPlayer then
            Bridge.notify(src, {
                title = "Error",
                description = "Player not found",
                type = "error"
            })
            return
        end

        Bridge.revivePlayer(target)

        Bridge.notify(src, {
            title = "Success",
            description = target == src and "You have been revived" or ("Revived %s"):format(xPlayer.getName()),
            type = "success"
        })
    end)
end
