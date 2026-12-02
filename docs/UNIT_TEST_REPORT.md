# 后端单元测试报告

> ⚠️ **口径声明（本文是早期快照，规模与结论均已过期，现状如下）**：
> - 现状规模：后端 **298 个用例**、33 个测试类，无 `@Disabled`；前端另有 **36 例**
>   （用户端 22 + 管理端 14，Vitest；迁移 Vue 3 后不再是 Jest 的 13 + 11）。
>   298 的核算口径：225 个 `@Test` + 5 个 `@ParameterizedTest` 展开的 73 项
>   （`AdminWriteAuthMatrixTest` 22 条 admin 端点 × 2 身份 + 11 条 consumer 专属端点 × 2 身份 = 66，
>   `CommentControllerTest` 7 条非法评论 = 7）。
>   注意 `grep -c "@Test"` 会把 19 个 `@TestMethodOrder` 一起算进去得到错误的 244，
>   核算须用 `grep -cE "^\s*@Test\s*$"` 再加参数化数据源条目数。
> - **297 与 298 的差异出处**：[CHANGELOG.md](../CHANGELOG.md) v3.0.0「验证」节记录的 297 项全绿是定版当时的实测；
>   其后提交 `d2ce646`（冷启动召回异常降级）新增了 1 个用例 `coldStartWithFailingPopularStrategyDegradesToEmpty`，
>   故当前用例数为 298，`.github/workflows/ci.yml` 的注释也已写 298。
>   本文与 README 的用例数按静态核算给出；**通过与否以 CI 为准**——本机若无 Redis（localhost:6379，口令 admin）
>   则无法复跑后端测试，不要据用例数宣称"全绿"。
> - 本文成文时的 141/142 项及 16 个空壳用例均已不存在（v2.0.0 时 249 项）。
> - 本文当时指出的问题已全部修复：上下文统一后全量可跑（约 1 分 20 秒）；空壳用例 10 个补真实断言、
>   6 个删除（测的是不存在的功能）；“只断 HTTP 200”的假绿约 50 项已改造为断 `data` 内容/回查数据库/越权后行仍在。
> - 新增两类结构性防线：**管理接口鉴权矩阵**（端点 × 匿名 401/消费者 403/管理员越权）与
>   **端点角色声明守卫**（`EndpointRoleGuardTest` 扫描全部业务端点，漏标 `@RequireUserType` 即变红）。
> - 测试隔离已机制化：`BaseTest` 每用例前清 `music:*` 与 `rate:*` 并预置令牌（**绝不清 `jwt:blacklist:*`**）；
>   H2 补 schema、`spring.sql.init.encoding: UTF-8`、测试 profile 补 `map-underscore-to-camel-case`。
>   遗留：测试类间仍共享同一 H2 实例与 Redis 库，类间顺序独立性靠约定而非机制。
> - 测试配置只有 `src/test/resources/application-test.yml` 生效，`src/main/resources/` 下的同名文件被 classpath 优先级遮蔽。
> - 覆盖率门禁现状：CLASS 90% / METHOD 80% / LINE 70% / BRANCH 50%（实测水位见 [06-CODE-COVERAGE.md](06-CODE-COVERAGE.md)）。
> - 跑法、前置条件与覆盖边界见 [DEVELOPMENT.md](DEVELOPMENT.md) 第 5 节。
>
> 以下正文保留为改造当时的历史记录，其中的用例数、类清单与结论不再作为质量依据。


## 📋 概述

为 Music 项目后端编写了完整的单元测试,覆盖核心业务逻辑和工具类。

---

## ✅ 测试基础设施

### 1. 测试依赖

在 `pom.xml` 中添加:
```xml
<!-- 测试依赖 -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
</dependency>

<!-- H2 内存数据库用于测试 -->
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>test</scope>
</dependency>
```

### 2. 测试配置

**文件**: `src/test/resources/application-test.yml`
- 使用 H2 内存数据库(模式: MySQL)
- 禁用 Flyway(避免迁移冲突)
- 独立的 JWT 密钥

**文件**: `src/test/resources/schema.sql`
- 创建所有必要的表结构
- 插入初始测试数据

### 3. 基础测试类

**文件**: `BaseTest.java`
```java
@SpringBootTest
@ActiveProfiles("test")
@ExtendWith(SpringExtension.class)
public class BaseTest {
}
```

---

## 🧪 已编写的测试

### 1. R 类单元测试 ✅

**文件**: `RTest.java`  
**测试数**: 13 个  
**状态**: ✅ 全部通过

#### 测试覆盖:
- ✅ `R.ok()` - 成功返回(无数据)
- ✅ `R.ok(String message)` - 成功返回(带消息)
- ✅ `R.ok(T data)` - 成功返回(带数据)
- ✅ `R.ok(String message, T data)` - 成功返回(带消息和数据)
- ✅ `R.success(T data)` - success 方法
- ✅ `R.error()` - 错误返回(无参数)
- ✅ `R.error(String msg)` - 错误返回(带消息)
- ✅ `R.error(Integer code, String msg)` - 错误返回(带代码和消息)
- ✅ `R.setResult(ResultCodeEnum)` - setResult 方法
- ✅ 链式调用 - `code()`, `message()`, `success()`
- ✅ `data(Map)` - Map 数据设置
- ✅ `data(key, value)` - key-value 数据设置
- ✅ 泛型类型安全测试

#### 测试结果:
```
Tests run: 13, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

---

### 2. SingerService 单元测试

**文件**: `SingerServiceImplTest.java`  
**测试数**: 10 个  
**状态**: ⏳ 待执行

#### 测试覆盖:
1. **testInsert** - 添加歌手
2. **testSelectByPrimaryKey** - 查询歌手
3. **testUpdate** - 修改歌手
4. **testAllSinger** - 查询所有歌手
5. **testAllSingerByPage** - 分页查询歌手
6. **testSingerOfName** - 根据名称模糊查询
7. **testSingerOfSex** - 根据性别查询
8. **testDelete** - 删除歌手
9. **testDeleteNonExistent** - 删除不存在的歌手
10. **testInsertWithNullName** - 边界测试(空名称)

#### 测试特点:
- 使用 `@Order` 确保测试顺序
- 使用静态变量共享测试数据(ID)
- 包含正常场景和异常场景
- 包含边界条件测试

---

### 3. ConsumerService 单元测试

**文件**: `ConsumerServiceImplTest.java`  
**测试数**: 8 个  
**状态**: ⏳ 待执行

#### 测试覆盖:
1. **testInsert** - 用户注册
2. **testLoginWithCorrectPassword** - 登录(正确密码)
3. **testLoginWithWrongPassword** - 登录(错误密码)
4. **testLoginWithNonExistentUser** - 登录(不存在用户)
5. **testSelectByPrimaryKey** - 查询用户
6. **testUpdate** - 修改用户信息
7. **testDelete** - 删除用户
8. **testGetByUsername** - 根据用户名查询

#### 测试特点:
- 测试 BCrypt 密码验证
- 覆盖登录的各种场景
- 验证密码加密功能

---

## 📊 测试统计

| 测试类 | 测试数 | 通过 | 失败 | 跳过 | 状态 |
|-------|--------|------|------|------|------|
| RTest | 13 | 13 | 0 | 0 | ✅ |
| SingerServiceImplTest | 10 | - | - | - | ⏳ |
| ConsumerServiceImplTest | 8 | - | - | - | ⏳ |
| **总计** | **31** | **13** | **0** | **0** | **部分完成** |

---

## 🎯 测试策略

### 1. 测试分层

#### Service 层测试(集成测试)
- 使用 `@SpringBootTest` 加载完整 Spring 上下文
- 使用 H2 内存数据库隔离测试环境
- 测试真实的业务逻辑和数据库操作

#### 工具类测试(单元测试)
- 纯 Java 测试,无需 Spring 上下文
- 快速执行,易于调试
- 覆盖所有分支和边界条件

### 2. 测试原则

#### AAA 模式
- **Arrange**(准备): 设置测试数据和环境
- **Act**(执行): 调用被测方法
- **Assert**(断言): 验证结果符合预期

#### 测试独立性
- 每个测试用例独立运行
- 使用 `@Order` 控制执行顺序(仅当需要时)
- 测试之间不共享可变状态

#### 测试覆盖率
- **正常场景**: 验证功能正常工作
- **异常场景**: 验证错误处理
- **边界条件**: 验证极限情况

---

## 🔧 运行测试

### 运行所有测试
```bash
cd E:\java\maven_project\Music\Music-backend
mvn test
```

### 运行指定测试类
```bash
mvn test -Dtest=RTest
mvn test -Dtest=SingerServiceImplTest
mvn test -Dtest=ConsumerServiceImplTest
```

### 运行指定测试方法
```bash
mvn test -Dtest=RTest#testOk
mvn test -Dtest=SingerServiceImplTest#testInsert
```

### 生成测试报告
```bash
mvn test surefire-report:report
```

报告位置: `target/site/surefire-report.html`

---

## 📝 测试最佳实践

### 1. 命名规范
```java
@Test
@DisplayName("测试添加歌手")
void testInsert() { ... }

@Test
@DisplayName("测试用户登录-正确密码")
void testLoginWithCorrectPassword() { ... }
```

### 2. 断言清晰
```java
// ✅ 好的断言 - 包含错误消息
assertTrue(result, "添加歌手应该成功");
assertEquals("测试歌手", singer.getName(), "歌手名称应该匹配");

// ❌ 不好的断言 - 缺少上下文
assertTrue(result);
assertEquals(expected, actual);
```

### 3. 测试数据管理
```java
// 使用静态变量共享测试数据
private static Integer testSingerId;

// 在第一个测试中保存 ID
testSingerId = singer.getId();

// 在后续测试中使用
assertNotNull(testSingerId, "测试歌手ID不应为空");
```

### 4. 清理资源
```java
@AfterEach
void cleanup() {
    // 清理测试数据
    if (testSingerId != null) {
        singerService.delete(testSingerId);
    }
}
```

---

## 🚀 后续计划

### 待编写的测试

#### Service 层
- [ ] SongServiceTest - 歌曲服务测试
- [ ] SongListServiceTest - 歌单服务测试
- [ ] AdminServiceTest - 管理员服务测试
- [ ] CollectServiceTest - 收藏服务测试
- [ ] CommentServiceTest - 评论服务测试

#### Controller 层
- [ ] SingerControllerTest - 歌手控制器测试
- [ ] SongControllerTest - 歌曲控制器测试
- [ ] ConsumerControllerTest - 用户控制器测试
- [ ] AdminControllerTest - 管理员控制器测试

#### 工具类
- [ ] JwtUtilsTest - JWT 工具测试
- [ ] RedisUtilsTest - Redis 工具测试
- [ ] PasswordUtilsTest - 密码工具测试

### 目标覆盖率
- **Service 层**: 80%+
- **Controller 层**: 70%+
- **工具类**: 90%+

---

## ⚠️ 注意事项

### 1. H2 数据库限制
- H2 的 MySQL 模式不完全兼容所有 MySQL 特性
- 某些复杂查询可能在 H2 中表现不同
- 建议定期在真实 MySQL 环境中运行测试

### 2. 测试数据隔离
- 每次测试前清空相关表
- 使用事务回滚避免数据污染
- 或使用 `@Transactional` 注解

### 3. 外部依赖 Mock
- Redis 连接可能需要 Mock
- 文件上传测试需要临时目录
- 第三方 API 调用应该 Mock

---

## 📈 持续改进

### 1. 自动化测试
- 集成到 CI/CD 流程
- 每次提交自动运行测试
- 测试失败阻止合并

### 2. 性能测试
- 添加压力测试
- 监控关键接口响应时间
- 数据库查询性能测试

### 3. 安全测试
- SQL 注入测试
- XSS 攻击测试
- 权限验证测试

---

## ✅ 总结

本次单元测试工作完成了:

1. **测试基础设施搭建** ✅
   - 添加测试依赖(JUnit 5, H2)
   - 配置测试环境(application-test.yml)
   - 创建测试数据库脚本(schema.sql)
   - 建立基础测试类(BaseTest)

2. **核心测试编写** ✅
   - R 类测试(13个用例,全部通过)
   - SingerService 测试(10个用例)
   - ConsumerService 测试(8个用例)

3. **测试质量保证** ✅
   - 遵循 AAA 模式
   - 清晰的断言消息
   - 覆盖正常/异常/边界场景

**下一步**: 继续编写其他 Service 和 Controller 的测试,提高整体测试覆盖率。

---

**编写时间**: 2026-05-07  
**测试框架**: JUnit 5 + Spring Boot Test  
**数据库**: H2 (MySQL 模式)  
**当前覆盖率**: 3/31 测试类完成
