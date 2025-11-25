import React, { useState, useEffect, useRef } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { Text, Card, Button, Checkbox, TouchableRipple, useTheme } from 'react-native-paper';
import { apiUpdateWorkerCategories, apiGetWorkerOnlineState } from '../../apis/worker';
import { apiGetOrderCategories } from '../../apis/order';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_ERROR_MSG } from '../../utils';

type OrderCategory = {
  id: number;
  name: string;
  delFlag: boolean;
};

type WorkerSkill = {
  categoryId: number;
  categoryName: string;
  isSelected: boolean;
};

const ManageCategories = () => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const isFirstRender = useRef(true); // 标记是否首次渲染
  const [trigger, setTrigger] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [categories, setCategories] = useState<OrderCategory[]>([]);
  const [workerSkills, setWorkerSkills] = useState<WorkerSkill[]>([]);

  const fetchUserInfo = async () => {
    const userInfoCache = await AsyncStorage.getItem('userInfo');
    if (userInfoCache) {
      try {
        const categories = JSON.parse(userInfoCache).categories.split(',').map((v: string) => parseInt(v));
        setSelected(categories);
      } catch (error) {
      } finally {
        setTrigger(prev => prev + 1);
      }
    }
  }

  const fetchCategories = async () => {
    // 获取订单类别
    apiGetOrderCategories().then(res => {
      const { data } = res;
      if (data && data.data) {
        console.log('Categories loaded:', data.data);
        setCategories(data.data);
        // 初始化工人技能列表，默认都未选中
        const skills = !!data.data ? data.data.map((cat: any) => ({
          categoryId: cat.id,
          categoryName: cat.name,
          isSelected: selected.includes(cat.id) ? true : false
        })) : [];
        setWorkerSkills(skills);
      } else {
        throw new Error("Failed to load categories");
      }
    }).catch(err => {
      console.log('Failed to load categories:', err);
      let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
      Alert.alert('Error', errorMsg);
    });
  }

  useEffect(() => {
    if (isFirstRender.current) {
      fetchUserInfo();
      // 首次渲染后设为 false
      isFirstRender.current = false;
      // 跳过首次执行
      return;
    }
    fetchCategories();
  }, [selected, trigger]);

  const toggleSkill = (categoryId: number) => {
    setWorkerSkills(prev =>
      !!prev && prev.map(skill =>
        skill.categoryId === categoryId
          ? { ...skill, isSelected: !skill.isSelected }
          : skill
      )
    );
  };

  const handleSave = () => {
    const selectedSkills = workerSkills.filter(skill => skill.isSelected);
    if (selectedSkills.length === 0) {
      Alert.alert('Warning', 'Please select at least one category');
      return;
    }

    setLoading(true);
    // 将选中的类别ID转换为逗号分隔的字符串
    const categoryIds = !!selectedSkills ? selectedSkills.map(skill => skill.categoryId).join(',') : [];
    // 调用API保存工人的技能选择
    let isOnline = true;
    apiGetWorkerOnlineState().then((res) => {
      isOnline = !!(res.data?.data)
      if (isOnline) {
        setLoading(false);
        return Alert.alert('Warning', 'Please put yourself offline before modifying your profile');
      }
    }).finally(() => {
      if (isOnline) return;
      apiUpdateWorkerCategories(categoryIds)
        .then(async res => {
          const { data } = res;
          if (data && data.data) {
            Alert.alert('Success', `Successfully saved ${selectedSkills.length} categories`);
            const userInfoCache = await AsyncStorage.getItem('userInfo');
            if (userInfoCache) {
              const userInfo = JSON.parse(userInfoCache);
              userInfo.categories = categoryIds;
              await AsyncStorage.setItem('userInfo', JSON.stringify(userInfo));
            }
          } else {
            throw new Error('Failed to save categories');
          }
        })
        .catch(err => {
          console.log('Failed to save categories:', err);
          let errorMsg = (err.response?.data?.message || DEFAULT_ERROR_MSG);
          Alert.alert('Error', errorMsg);
        }).finally(() => {
          setLoading(false);
        });
    })
  };

  const getSelectedCount = () => {
    return workerSkills.filter(skill => skill.isSelected).length;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Choose your work categories</Text>
        <Text style={styles.subtitle}>{getSelectedCount()} categories chosen</Text>
      </View>

      <ScrollView style={styles.categoriesList}>
        {!!workerSkills ? workerSkills.map(skill => (
          <TouchableRipple
            key={skill.categoryId}
            onPress={() => toggleSkill(skill.categoryId)}
            style={styles.categoryItem}
          >
            <Card style={styles.categoryCard}>
              <Card.Content style={styles.cardContent}>
                <Checkbox
                  status={skill.isSelected ? 'checked' : 'unchecked'}
                  onPress={() => toggleSkill(skill.categoryId)}
                />
                <Text style={styles.categoryText}>{skill.categoryName}</Text>
              </Card.Content>
            </Card>
          </TouchableRipple>
        )) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          mode="contained"
          onPress={handleSave}
          loading={loading}
          buttonColor={colors.secondary}
          style={styles.saveButton}
          disabled={getSelectedCount() === 0 || loading}
        >
          Save ({getSelectedCount()})
        </Button>
      </View>
    </View>
  );
};

export default ManageCategories;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  categoriesList: {
    flex: 1,
    padding: 16,
  },
  categoryItem: {
    marginBottom: 12,
  },
  categoryCard: {
    elevation: 2,
    borderRadius: 8,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  categoryText: {
    fontSize: 18,
    marginLeft: 16,
    color: '#333',
    flex: 1,
  },
  footer: {
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  saveButton: {
  },
});
