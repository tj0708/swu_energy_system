'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create building table
    await queryInterface.createTable('building', {
      building_id: {
        type: Sequelize.STRING(50),
        primaryKey: true,
      },
      building_name: {
        type: Sequelize.STRING(200),
        allowNull: false,
      },
      building_type: {
        type: Sequelize.ENUM('教学楼', '学生宿舍', '实验室', '行政楼', '图书馆', '食堂', '体育场馆'),
        allowNull: false,
      },
      campus_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'campus',
          key: 'campus_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      floor_count: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      total_area: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    // Create meter table
    await queryInterface.createTable('meter', {
      meter_id: {
        type: Sequelize.STRING(50),
        primaryKey: true,
      },
      meter_name: {
        type: Sequelize.STRING(200),
        allowNull: false,
      },
      building_id: {
        type: Sequelize.STRING(50),
        allowNull: false,
        references: {
          model: 'building',
          key: 'building_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      parent_meter_id: {
        type: Sequelize.STRING(50),
        allowNull: true,
        references: {
          model: 'meter',
          key: 'meter_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      installation_location: {
        type: Sequelize.STRING(200),
        allowNull: true,
      },
      voltage_ratio: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      current_ratio: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      remarks: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    // Create energy_consumption_data table
    await queryInterface.createTable('energy_consumption_data', {
      data_id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      meter_id: {
        type: Sequelize.STRING(50),
        allowNull: false,
        references: {
          model: 'meter',
          key: 'meter_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      reading_time: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      total_kwh: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
      },
      kwh_forward: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: true,
      },
      ap_power: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      voltage: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      current: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Create user table
    await queryInterface.createTable('user', {
      user_id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      username: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
      },
      password_hash: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      real_name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      department: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      role: {
        type: Sequelize.ENUM('super_admin', 'energy_admin', 'building_admin'),
        allowNull: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    // Create building_permission table
    await queryInterface.createTable('building_permission', {
      permission_id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'user',
          key: 'user_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      building_id: {
        type: Sequelize.STRING(50),
        allowNull: false,
        references: {
          model: 'building',
          key: 'building_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      permission_level: {
        type: Sequelize.ENUM('view', 'manage'),
        allowNull: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    // Create alarm_rule table
    await queryInterface.createTable('alarm_rule', {
      rule_id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      rule_name: {
        type: Sequelize.STRING(200),
        allowNull: false,
      },
      target_type: {
        type: Sequelize.ENUM('meter', 'building'),
        allowNull: false,
      },
      target_id: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },
      rule_type: {
        type: Sequelize.ENUM('power_over', 'energy_spike', 'energy_drop', 'off_hours'),
        allowNull: false,
      },
      threshold: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      condition_json: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      is_enabled: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    // Create alarm_event table
    await queryInterface.createTable('alarm_event', {
      event_id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      rule_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'alarm_rule',
          key: 'rule_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      meter_id: {
        type: Sequelize.STRING(50),
        allowNull: true,
        references: {
          model: 'meter',
          key: 'meter_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      building_id: {
        type: Sequelize.STRING(50),
        allowNull: true,
        references: {
          model: 'building',
          key: 'building_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      trigger_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      trigger_time: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      alarm_message: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM('new', 'acknowledged', 'resolved'),
        allowNull: false,
        defaultValue: 'new',
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    // Add indexes
    await queryInterface.addIndex('building', ['campus_id']);
    await queryInterface.addIndex('meter', ['building_id']);
    await queryInterface.addIndex('energy_consumption_data', ['meter_id', 'reading_time']);
    await queryInterface.addIndex('energy_consumption_data', ['reading_time']);
    await queryInterface.addIndex('user', ['username']);
    await queryInterface.addIndex('building_permission', ['user_id', 'building_id'], { unique: true });
    await queryInterface.addIndex('alarm_event', ['rule_id']);
    await queryInterface.addIndex('alarm_event', ['status']);
    await queryInterface.addIndex('alarm_event', ['trigger_time']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('alarm_event');
    await queryInterface.dropTable('alarm_rule');
    await queryInterface.dropTable('building_permission');
    await queryInterface.dropTable('user');
    await queryInterface.dropTable('energy_consumption_data');
    await queryInterface.dropTable('meter');
    await queryInterface.dropTable('building');
  },
};
