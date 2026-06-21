const CertManager = artifacts.require("CertManager");

module.exports = function(deployer) {
  deployer.deploy(CertManager);
};