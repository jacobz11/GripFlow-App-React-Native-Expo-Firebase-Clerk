import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  TouchableWithoutFeedback,
  Alert,
  RefreshControl,
  Platform,
} from "react-native";
import Text from "../FontComponents/Text";
import TextInput from "../FontComponents/TextInput";
import { useState, useEffect } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../../configs/FirebaseConfig";
import CalisTutorialsCard from "./CalisTutorialsCard";
import { Colors } from "../../constants/Colors";
import { useLanguage, useTheme } from "../../utils/SettingsProvider";
import CalisTutorialsCardGrid from "./CalisTutorialsCardGrid";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import TranslateCategory from "../../languages/TranslateCategory";

export default function CalisTutorials({
  tutorialList = null,
  isHome,
  onRefreshCallback = null,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [calisTutorialsList, setCalisTutorialList] = useState([]);
  const [allTutorials, setAllTutorials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";
  const { isRtl, strings } = useLanguage();
  const [gridLayout, setGridLayout] = useState(false);
  const [changeFilter, setChangeFilter] = useState(false);

  useEffect(() => {
    GetCategories();

    // If tutorialList is provided (from AllTutorials page), use it instead of fetching
    if (tutorialList !== null) {
      setAllTutorials(tutorialList);
      setCalisTutorialList(tutorialList);
    } else {
      // Only fetch tutorials if no tutorialList is provided (home page)
      GetCalisTutorials();
    }
  }, [tutorialList]);

  const HandleSearch = async (text) => {
    setLoading(true);
    setSearchQuery(text);

    if (text.length === 0) {
      if (selectedCategory === "All") {
        setCalisTutorialList(allTutorials);
      } else {
        const filtered = allTutorials.filter(
          (tutorial) => tutorial.category === selectedCategory
        );
        setCalisTutorialList(filtered);
      }
      setLoading(false);
      return;
    }

    try {
      const lowerCaseText = text.toLowerCase();
      // Filter from all tutorials regardless of current category during search
      const tutorials = allTutorials.filter((tutorial) =>
        tutorial.name.toLowerCase().includes(lowerCaseText)
      );
      setCalisTutorialList(tutorials);
    } catch (error) {
      console.error("Error filtering tutorials:", error);
      Alert.alert("Error", "Failed to search tutorials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const onChangeGrid = () => {
    setGridLayout(!gridLayout);
  };

  const onChangeFilter = () => {
    setChangeFilter(!changeFilter);
  };

  // Handler for outside click to hide dropdown
  const handleOutsideClick = () => {
    if (changeFilter) {
      setChangeFilter(false);
    }
  };

  const GetCategories = async () => {
    try {
      const q = query(collection(db, "Category"));
      const querySnapshot = await getDocs(q);
      const categoriesList = [];
      querySnapshot.forEach((doc) => {
        categoriesList.push(doc.data());
      });
      setCategories(categoriesList);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const GetCalisTutorials = async () => {
    setLoading(true);
    setCalisTutorialList([]);
    try {
      const q = query(
        collection(db, "CalisTutorials"),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);

      const tutorials = [];
      querySnapshot.forEach((doc) => {
        tutorials.push({ id: doc.id, ...doc.data() });
      });

      setAllTutorials(tutorials);
      setCalisTutorialList(tutorials);
    } catch (error) {
      console.error("Error fetching tutorials:", error);
    } finally {
      setLoading(false);
    }
  };

  // Pull-to-refresh handler
  const onRefresh = async () => {
    setRefreshing(true);

    try {
      // Reset filters and search
      setSearchQuery("");
      setSelectedCategory("All");
      setChangeFilter(false);

      // If we're on a filtered page (AllTutorials) and have a callback, use it
      if (tutorialList !== null && onRefreshCallback) {
        await onRefreshCallback();
      } else {
        // We're on the home page, reload from database
        await GetCategories();
        await GetCalisTutorials();
      }
    } catch (error) {
      console.error("Error refreshing tutorials:", error);
      Alert.alert("Error", "Failed to refresh tutorials. Please try again.");
    } finally {
      setRefreshing(false);
    }
  };

  const filterByCategory = (categoryName) => {
    setSelectedCategory(categoryName);
    setChangeFilter(false);

    // Clear search when changing category
    setSearchQuery("");

    if (categoryName === "All") {
      setCalisTutorialList(allTutorials);
    } else {
      const filtered = allTutorials.filter(
        (tutorial) => tutorial.category === categoryName
      );
      setCalisTutorialList(filtered);
    }
  };

  const chunkArray = (array, size) => {
    const chunked = [];
    for (let i = 0; i < array.length; i += size) {
      chunked.push(array.slice(i, i + size));
    }
    return chunked;
  };

  const renderTutorialGrid = ({ item: row, index: rowIndex }) => (
    <View key={rowIndex} style={styles.row}>
      {row.map((item, itemIndex) => (
        <View key={item.id} style={styles.cardContainer}>
          <CalisTutorialsCardGrid tutorial={item} />
        </View>
      ))}
      {row.length === 1 && <View style={styles.cardContainer} />}
    </View>
  );

  const renderFilterDropdown = () => {
    if (!changeFilter) return null;

    // Get unique categories from current tutorials (for filtered pages)
    const availableCategories =
      tutorialList !== null
        ? [...new Set(allTutorials.map((tutorial) => tutorial.category))]
        : categories.map((cat) => cat.name);

    return (
      <View
        style={[
          styles.dropdown,
          isDarkMode && styles.dropdownDark,
          isRtl && styles.dropdownHebrew,
        ]}
      >
        <TouchableOpacity
          style={[
            styles.dropdownItem,
            selectedCategory === "All" && styles.selectedItem,
            selectedCategory === "All" && isDarkMode && styles.selectedItemDark,
          ]}
          onPress={() => filterByCategory("All")}
        >
          <Text
            weight={selectedCategory === "All" && 500}
            style={[
              styles.dropdownText,
              isDarkMode && styles.dropdownTextDark,
              selectedCategory === "All" && styles.selectedText,
            ]}
          >
            {strings.filter.all}
          </Text>
        </TouchableOpacity>

        {tutorialList !== null
          ? // For filtered pages, only show categories that exist in the current tutorials
            availableCategories.map((categoryName, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dropdownItem,
                  selectedCategory === categoryName && styles.selectedItem,
                  selectedCategory === categoryName &&
                    isDarkMode &&
                    styles.selectedItemDark,
                ]}
                onPress={() => filterByCategory(categoryName)}
              >
                <Text
                  weight={selectedCategory === categoryName && 500}
                  style={[
                    styles.dropdownText,
                    isDarkMode && styles.dropdownTextDark,
                    selectedCategory === categoryName && styles.selectedText,
                  ]}
                >
                  {isRtl
                    ? TranslateCategory({ category: categoryName })
                    : categoryName}
                </Text>
              </TouchableOpacity>
            ))
          : // For home page, show all categories
            categories.map((category, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dropdownItem,
                  selectedCategory === category.name && styles.selectedItem,
                  selectedCategory === category.name &&
                    isDarkMode &&
                    styles.selectedItemDark,
                ]}
                onPress={() => filterByCategory(category.name)}
              >
                <Text
                  weight={selectedCategory === category.name && 500}
                  style={[
                    styles.dropdownText,
                    isDarkMode && styles.dropdownTextDark,
                    selectedCategory === category.name && styles.selectedText,
                  ]}
                >
                  {isRtl
                    ? TranslateCategory({ category: category.name })
                    : category.name}
                </Text>
              </TouchableOpacity>
            ))}
      </View>
    );
  };

  // Determine what title to show
  const getTitle = () => {
    if (searchQuery.length > 0) {
      return strings.search.results;
    }
    return strings.home.tutorials;
  };

  // Determine what empty message to show
  const getEmptyMessage = () => {
    if (searchQuery.length > 0) {
      return `${strings.search.notFound} "${searchQuery}"`;
    }
    return `${strings.filter.notFoundText} "${
      isRtl
        ? TranslateCategory({ category: selectedCategory })
        : selectedCategory
    }"`;
  };

  const getEmptyButtonText = () => {
    if (searchQuery.length > 0) {
      return strings.search.clear;
    }
    return strings.filter.notFoundButton;
  };

  const handleEmptyAction = () => {
    if (searchQuery.length > 0) {
      setSearchQuery("");
      // Restore category filter
      if (selectedCategory === "All") {
        setCalisTutorialList(allTutorials);
      } else {
        const filtered = allTutorials.filter(
          (tutorial) => tutorial.category === selectedCategory
        );
        setCalisTutorialList(filtered);
      }
    } else {
      filterByCategory("All");
    }
  };

  return (
    <>
      <View
        style={[
          styles.searchContainer,
          isDarkMode && styles.searchContainerDark,
        ]}
      >
        <Ionicons name="search" size={24} color={Colors.PRIMARY} />
        <TextInput
          placeholder={strings.explore.searchPlaceholder}
          placeholderTextColor={
            isDarkMode ? Colors.dark.text : Colors.light.text
          }
          style={[
            styles.searchPlaceholder,
            isDarkMode && styles.searchPlaceholderDark,
          ]}
          value={searchQuery}
          onChangeText={(text) => HandleSearch(text)}
        />
      </View>

      <TouchableWithoutFeedback onPress={handleOutsideClick}>
        <View style={styles.mainContainer}>
          <View style={[styles.container, isRtl && styles.containerHebrew]}>
            <Text
              weight={700}
              style={[styles.txt1, isDarkMode && styles.txt1Dark]}
            >
              {getTitle()}
            </Text>
            <View style={styles.gridButtons}>
              <TouchableOpacity onPress={() => onChangeGrid()}>
                {gridLayout ? (
                  <MaterialCommunityIcons
                    name="view-agenda"
                    size={25}
                    color={Colors.PRIMARY}
                  />
                ) : (
                  <Ionicons name="grid" size={24} color={Colors.PRIMARY} />
                )}
              </TouchableOpacity>
              {/* Only show filter when not searching and when there are multiple categories */}
              {searchQuery.length === 0 && (
                <View style={styles.filterContainer}>
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation();
                      onChangeFilter();
                    }}
                    style={styles.filter}
                  >
                    {changeFilter ? (
                      <MaterialCommunityIcons
                        name="filter-minus"
                        size={24}
                        color={Colors.PRIMARY}
                        style={styles.filterMinus}
                      />
                    ) : (
                      <MaterialCommunityIcons
                        name="filter-menu"
                        size={24}
                        color={Colors.PRIMARY}
                      />
                    )}
                  </TouchableOpacity>
                  {renderFilterDropdown()}
                </View>
              )}
            </View>
          </View>

          {/* Only show category filter indicator when not searching and category is selected */}
          {selectedCategory !== "All" && searchQuery.length === 0 && (
            <View
              style={[
                styles.filterIndicator,
                isRtl && styles.filterIndicatorHebrew,
              ]}
            >
              <Text
                weight={700}
                style={[styles.filterText, isDarkMode && styles.filterTextDark]}
              >
                {strings.filter.filteredBy}{" "}
                {isRtl
                  ? TranslateCategory({ category: selectedCategory })
                  : selectedCategory}
              </Text>
              <TouchableOpacity onPress={() => filterByCategory("All")}>
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={Colors.PRIMARY}
                />
              </TouchableOpacity>
            </View>
          )}

          {loading ? (
            <ActivityIndicator
              size={"large"}
              color={isDarkMode ? "#fff" : Colors.PRIMARY}
              style={styles.load}
            />
          ) : calisTutorialsList.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text
                style={[styles.emptyText, isDarkMode && styles.emptyTextDark]}
              >
                {getEmptyMessage()}
              </Text>
              <TouchableOpacity
                onPress={handleEmptyAction}
                style={styles.resetButton}
              >
                <Text style={styles.resetButtonText}>
                  {getEmptyButtonText()}
                </Text>
              </TouchableOpacity>
            </View>
          ) : gridLayout ? (
            <FlatList
              data={chunkArray(calisTutorialsList, 2)}
              renderItem={renderTutorialGrid}
              keyExtractor={(item, index) => `row-${index}`}
              showsVerticalScrollIndicator={false}
              style={styles.flatListContainer}
              contentContainerStyle={{
                paddingBottom: isHome
                  ? Platform.OS === "android"
                    ? 55
                    : 60
                  : 0,
              }}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[Colors.PRIMARY]}
                  tintColor={isDarkMode ? Colors.dark.primary : Colors.PRIMARY}
                />
              }
              keyboardDismissMode="on-drag"
            />
          ) : (
            <FlatList
              data={calisTutorialsList}
              renderItem={({ item, index }) => (
                <CalisTutorialsCard tutorial={item} key={index} />
              )}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              style={styles.flatListContainer}
              contentContainerStyle={{
                paddingBottom: isHome
                  ? Platform.OS === "android"
                    ? 55
                    : 60
                  : 0,
              }}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[Colors.PRIMARY]}
                  tintColor={isDarkMode ? Colors.dark.primary : Colors.PRIMARY}
                />
              }
              keyboardDismissMode="on-drag"
            />
          )}
        </View>
      </TouchableWithoutFeedback>
    </>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  searchContainer: {
    width: "90%",
    alignSelf: "center",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 3,
    paddingLeft: 10,
    marginTop: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
  },
  searchContainerDark: {
    backgroundColor: Colors.dark.surface,
  },
  searchPlaceholder: {
    color: Colors.light.text,
    fontSize: 16,
    flex: 1,
  },
  searchPlaceholderDark: {
    color: Colors.dark.text,
  },
  container: {
    paddingInline: 20,
    paddingVertical: 10,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  containerHebrew: {
    flexDirection: "row-reverse",
  },
  gridButtons: {
    display: "flex",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  filterContainer: {
    position: "relative",
  },
  filter: {
    top: 1,
  },
  filterMinus: {
    top: -1,
    right: 1,
  },
  dropdown: {
    position: "absolute",
    top: 35,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.light.border,
    zIndex: 1000,
    minWidth: 120,
  },
  dropdownHebrew: {
    left: -34,
  },
  dropdownDark: {
    backgroundColor: Colors.dark.surface,
    borderColor: Colors.dark.border,
  },
  dropdownItem: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  selectedItem: {
    backgroundColor: Colors.PRIMARY + "20",
  },
  selectedItemDark: {
    backgroundColor: Colors.PRIMARY + "30",
  },
  dropdownText: {
    fontSize: 14,
    color: "#000",
  },
  dropdownTextDark: {
    color: Colors.dark.text,
  },
  selectedText: {
    color: Colors.PRIMARY,
  },
  filterIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: "rgba(255,255,255,0.6)",
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 10,
  },
  filterIndicatorHebrew: {
    flexDirection: "row-reverse",
  },
  filterText: {
    fontSize: 14,
    color: Colors.PRIMARY,
  },
  filterTextDark: {
    color: Colors.PRIMARY,
  },
  txt1: {
    fontSize: 25,
    // fontWeight: 700,
  },
  txt1Dark: {
    color: Colors.dark.text,
  },
  load: {
    marginTop: 20,
    marginLeft: 20,
  },
  flatListContainer: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  cardContainer: {
    flex: 1,
    marginHorizontal: 5,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 50,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    // fontWeight: 700,
    textAlign: "center",
    marginBottom: 15,
  },
  emptyTextDark: {
    color: Colors.dark.textSecondary,
  },
  resetButton: {
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  resetButtonText: {
    color: "#fff",
    // fontWeight: 500,
    fontSize: 14,
  },
});
