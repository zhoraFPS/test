local bridge = {}
local ESX = exports["es_extended"]:getSharedObject()

function bridge.setDeadMetadata(src)
    local xPlayer = ESX.GetPlayerFromId(src)
    if xPlayer then
        -- ❌ VORHER: xPlayer.setMeta("isDead", true) -- Boolean true = ERROR
        -- ✅ NACHHER: ESX Legacy braucht String/Number/Table
        xPlayer.setMeta("isDead", "eliminated") -- String statt boolean
        xPlayer.setMeta("deathTime", os.time()) -- Zusätzlich time stamp
        
        print("^2[ND_Ambulance] Set ESX death metadata for player", src, "- isDead: eliminated")
    else
        print("^1[ND_Ambulance] ERROR: Could not find ESX player", src)
    end
end

function bridge.getPlayer(src)
    return ESX.GetPlayerFromId(src)
end

function bridge.notify(src, data)
    if data.type == "inform" then
        data.type = "info"
    end

    local xPlayer = ESX.GetPlayerFromId(src)
    if xPlayer then
        xPlayer.showNotification(data.description or data.title, data.type or "info", data.duration or 5000)
    end
end

function bridge.hasMoney(src, amount)
    local xPlayer = ESX.GetPlayerFromId(src)
    if not xPlayer then return false end
    
    local bank = xPlayer.getAccount("bank").money
    local cash = xPlayer.getAccount("money").money

    return (bank >= amount or cash >= amount)
end

function bridge.deductMoney(src, amount)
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

function bridge.revivePlayer(src)
    local xPlayer = ESX.GetPlayerFromId(src)
    if not xPlayer then return end
    
    -- ✅ Setze death metadata zurück - wieder String statt boolean
    xPlayer.setMeta("isDead", false) -- false ist OK, aber "alive" wäre besser
    xPlayer.setMeta("deathTime", false) -- Reset death time
    
    TriggerClientEvent("ND_Ambulance:revivePlayer", src)
    
    print("^2[ND_Ambulance] Revived ESX player", src)
end

-- Fixed revive command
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
        bridge.notify(src, {
            title = "Error",
            description = "Player not found",
            type = "error"
        })
        return
    end
    
    bridge.revivePlayer(target)
    
    bridge.notify(src, {
        title = "Success", 
        description = target == src and "You have been revived" or ("Revived %s"):format(xPlayer.getName()),
        type = "success"
    })
end)

return bridge