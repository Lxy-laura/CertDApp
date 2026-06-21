module.exports = {
  networks: {
    development: {
      host: "127.0.0.1",     // Ganache 本地地址
      port: 7545,            // Ganache 默认 GUI 端口
      network_id: "*"        
    }
  },
  compilers: {
    solc: {                  // 这里必须修改为 solc
      version: "0.8.19",     // 指定编译器版本
      settings: {            // 建议加上这一段，开启优化器，防止部署时因合约过大报错
        optimizer: {
          enabled: true,
          runs: 200
        }
      }
    }
  }
};