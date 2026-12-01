const mongoose = require('mongoose');
const ledgerModel = require("./ledger.model")

const accountSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: {
        values: ['active', 'inactive'],
        message: 'Status must be either active or inactive',
    },
    default: 'active'
    },
    currency: {
        type: String,
        required: [true, 'Currency is required'],
        enum: {
            values: ['USD', 'EUR', 'GBP', 'JPY', 'INR'],
            message: 'Currency must be one of USD, EUR, GBP, JPY, INR'
        }
    }
}, {
    timestamps: true
})

accountSchema.index({ userId: 1, status: 1 })

accountSchema.methods.getBalance = async function(){
    const balanceData = await ledgerModel.aggregate([
        {$match: {account: this._id}},
        {
            $group: {
                _id: null,
                totalDebit: {
                    $sum:{
                        $cond:[
                            { $eq: ["$type", "debit"]},
                            "$amount",
                            0
                        ]
                    }
                },
                totalCredit: {
                    $sum: {
                        $cond:[
                            {$eq :["$type", "credit"]},
                            "$amount",
                            0
                        ]
                    }
                }
            }
        },
        {
            $project:{
                _id: 0,
                balance: {$subtract: ["$totalCredit", "$totalDebit"]}
            }
        }
    ])

    if(balanceData.length === 0){
        return 0;
    }

    return balanceData[0].balance;
}

const accountModel = mongoose.model('Account', accountSchema);

module.exports = accountModel;