const express = require('express');
const Web3 = require('web3');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const port = 3000;

app.use(cors()); 
app.use(express.json()); 

// 1. 配置 Web3
const ganacheRpc = "http://127.0.0.1:7545";
const web3 = new Web3(new Web3.providers.HttpProvider(ganacheRpc));

// 🚨 【最稳妥的方案】：直接使用 Ganache 的第一个账户，不需要手动填私钥！
let adminAccount = ""; 

async function init() {
    const accounts = await web3.eth.getAccounts();
    adminAccount = accounts[0];
    console.log("✅ 成功连接至 Ganache，默认管理员账户:", adminAccount);
}
init();

const contractAddress = "0xca7Aaf0A6b4AC4552d0954067c113845bB0a2fC0";

// 读取 ABI
const abiPath = path.join(__dirname, "../contract/build/contracts/CertManager.json");
const contractJson = JSON.parse(fs.readFileSync(abiPath, 'utf-8'));
const certContract = new web3.eth.Contract(contractJson.abi, contractAddress);

// 🚨 颁发/撤销接口修改：不再需要 signTransaction
// 因为 Ganache 在本地环境下会默认解锁所有账户，不需要私钥签名
app.post('/api/issue', async (req, res) => {
    try {
        const { idCard, courseName, issueDate, certHash } = req.body;
        // 使用 send 直接调用，Ganache 默认使用第一个账户作为发送者
        const receipt = await certContract.methods.issueCert(idCard, courseName, issueDate, certHash).send({
            from: adminAccount,
            gas: 300000
        });
        res.json({ code: 200, msg: "证书颁发成功", txHash: receipt.transactionHash });
    } catch (err) {
        res.json({ code: 500, msg: "颁发失败：" + err.message });
    }
});

app.post('/api/revoke', async (req, res) => {
    try {
        const { idCard, certIndex } = req.body;
        const receipt = await certContract.methods.revokeCert(idCard, certIndex).send({
            from: adminAccount,
            gas: 300000
        });
        res.json({ code: 200, msg: "证书撤销成功", txHash: receipt.transactionHash });
    } catch (err) {
        res.json({ code: 500, msg: "撤销失败：" + err.message });
    }
});

// 查询接口保持不变
app.get('/api/getAllCerts', async (req, res) => {
    try {
        const { idCard } = req.query;
        const certs = await certContract.methods.getAllCerts(idCard).call();
        const formatted = certs.map(c => ({
            index: Number(c.certIndex),
            courseName: c.courseName,
            issueDate: c.issueDate,
            certHash: c.certHash,
            isValid: c.isValid ? "有效" : "已撤销"
        }));
        res.json({ code: 200, data: formatted });
    } catch (err) {
        res.json({ code: 500, msg: "查询失败：" + err.message });
    }
});

app.listen(port, () => console.log(`🌐 服务运行于 http://localhost:${port}`));