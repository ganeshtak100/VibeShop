import { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Home: undefined;
  ProductDetails: { productId: string };
  Cart: undefined;
  Filter: undefined;
};

export type HomeScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Home'
>;

export type ProductDetailsScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'ProductDetails'
>;

export type CartScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Cart'
>;

export type FilterScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Filter'
>;
