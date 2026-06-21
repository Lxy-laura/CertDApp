// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title 课程证书管理智能合约
 * @dev 修复了 tx.origin 编译错误，并增加了全量高效查询接口 getAllCerts
 */
contract CertManager {
    struct Certificate {
        string idCard;      // 学员身份证号
        string courseName;  // 课程名称
        string issueDate;   // 颁发日期
        string certHash;    // 证书内容哈希（防篡改）
        bool isValid;       // 证书状态：true有效，false已撤销
        uint256 certIndex;  // 证书编号
    }

    address public admin; 
    uint256 public certCount; 

    // 存储：身份证号 => 证书数组
    mapping(string => Certificate[]) private userCerts;

    // 链上事件定义（修正：移除了非法的txHash，改为记录 operator 操作者地址）
    event CertIssued(string indexed idCard, uint256 certIndex, address operator);
    event CertRevoked(string indexed idCard, uint256 certIndex, address operator);

    constructor() {
        admin = msg.sender;
        certCount = 0;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, unicode"无权限：仅管理员可操作");
        _;
    }

    // 核心功能1：管理员颁发证书
    function issueCert(
        string memory _idCard,
        string memory _courseName,
        string memory _issueDate,
        string memory _certHash
    ) public onlyAdmin {
        require(bytes(_idCard).length > 0, unicode"身份证号不能为空");
        require(bytes(_certHash).length > 0, unicode"证书哈希不能为空");

        Certificate memory newCert = Certificate({
            idCard: _idCard,
            courseName: _courseName,
            issueDate: _issueDate,
            certHash: _certHash,
            isValid: true,
            certIndex: userCerts[_idCard].length
        });
        userCerts[_idCard].push(newCert);
        certCount++;
        
        emit CertIssued(_idCard, newCert.certIndex, msg.sender);
    }

    // 核心功能2：管理员撤销证书
    function revokeCert(string memory _idCard, uint256 _certIndex) public onlyAdmin {
        require(_certIndex < userCerts[_idCard].length, unicode"证书编号不存在");
        Certificate storage cert = userCerts[_idCard][_certIndex];
        require(cert.isValid == true, unicode"该证书已撤销");
        
        cert.isValid = false;
        emit CertRevoked(_idCard, _certIndex, msg.sender);
    }

    // 核心功能3：全量查询（🌟 关键优化项：一次性返回全部证书，解决循环请求卡顿）
    function getAllCerts(string memory _idCard) public view returns (Certificate[] memory) {
        return userCerts[_idCard];
    }

    function getCertCountByUser(string memory _idCard) public view returns(uint256) {
        return userCerts[_idCard].length;
    }
}