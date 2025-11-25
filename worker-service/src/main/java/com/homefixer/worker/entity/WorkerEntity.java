package com.homefixer.worker.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// @Data 注解是 Lombok 库中的一个注解，它用于自动生成 Java 类中的常见方法，包括 getter、
// setter、toString()、equals()、hashCode() 和 constructor 方法
// @NoArgsConstructor表示为该类添加一个默认无参构造方法
// @Data annotation is an annotation from Lombok library, used to automatically generate common methods in Java classes, including getter,
// setter, toString(), equals(), hashCode() and constructor methods
// @NoArgsConstructor adds a default no-argument constructor to the class

// @Entity 标记一个类为 JPA 实体，表示该类的实例可以映射到数据库中的一条记录。只要有 @Entity 注解，
// JPA 就会自动在数据库中创建对应的表，表名通常为类名（符合数据库的命名规则）。
// @Entity marks a class as a JPA entity, indicating that instances of this class can be mapped to database records. With @Entity annotation,
// JPA will automatically create corresponding tables in the database, table names are usually class names (following database naming conventions).

// @Table 是可选的，它提供了更多自定义选项。可以用它指定表的名称、模式（schema）、以及在多列上创建唯一约束等
// @Table is optional, it provides more customization options. Can be used to specify table name, schema, and create unique constraints on multiple columns
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "t_worker")
public class WorkerEntity {
    // @Id注释用来标识主键，作为数据库物理主键，优化查询性能，内部使用，不暴露给用户
    // @Id annotation is used to identify primary key, as database physical primary key, optimize query performance, internal use, not exposed to users
    // @GeneratedValue 使用自增ID，保证id索引的效率
    // @GeneratedValue uses auto-increment ID, ensures id index efficiency
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // uuid作为展示ID，保证唯一性和安全性
    // uuid as display ID, ensures uniqueness and security
    @Column(columnDefinition = "BINARY(16)")
    // 如果要考虑兼容性可以使用String存储UUID，但是占空间更大，且语意不明
    // If compatibility is considered, String can be used to store UUID, but takes more space and is semantically unclear
    private UUID uuid;
    private String password;
    @Column(name = "first_name")
    private String firstName;
    @Column(name = "last_name")
    private String lastName;
    @Column(unique = true)
    private String email;
    private String address;
    private String houseNumber;
    @Column(precision = 10, scale = 8)
    private BigDecimal latitude;
    @Column(precision = 11, scale = 8)
    private BigDecimal longitude;
    private String categories;
    @Column(nullable = false, columnDefinition = "TINYINT(1) DEFAULT 0")
    private Boolean delFlag; // 0 not deleted, 1 deleted
    @Column(columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    @CreationTimestamp
    private Instant createTime;
    @Column(nullable = false, columnDefinition = "TINYINT(1) DEFAULT 0")
    private Boolean isBlocked; // 是否被锁定，0 not locked, 1 locked
    // Whether blocked, 0 not locked, 1 locked
    private Instant blockUntil; // 锁定到期时间
    // Block until time
}
