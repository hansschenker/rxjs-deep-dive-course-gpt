module Main where

import Control.Monad (replicateM, unless)

-- Name the two choices we make when taking apart a list.
foldR :: (a -> b -> b) -> b -> [a] -> b
foldR _    base []     = base
foldR step base (x:xs) = step x (foldR step base xs)

sumR, productR :: [Integer] -> Integer
sumR     = foldR (+) 0
productR = foldR (*) 1

-- Remember a value. The first rule acts first.
applyMany :: a -> [a -> a] -> a
applyMany start = foldl (\value rule -> rule value) start

-- Remember a function. The last rule acts first.
composeMany :: [a -> a] -> a -> a
composeMany = foldR (.) id

-- Mirror the order in which RxJS receives the rules.
buildLeft, composeForward :: [a -> a] -> a -> a
buildLeft      = foldl (.) id
composeForward = foldl (flip (.)) id

type Rule = Integer -> Integer

addOne, double :: Rule
addOne = (+ 1)
double = (* 2)

-- The same 364 lists and five inputs as the RxJS test.
agrees :: ([Rule], Integer) -> Bool
agrees (rs, x) =
  composeMany rs x == buildLeft rs x &&
  composeMany rs x == foldr (.) id rs x &&
  composeMany rs x == applyMany x (reverse rs) &&
  composeForward rs x == applyMany x rs

main :: IO ()
main = do
  let rules = [addOne, double]
      lists = concat [replicateM n [addOne, double, subtract 3] | n <- [0..5]]
      cases = [(rs, x) | rs <- lists, x <- [-2, -1, 0, 1, 3]]
  print (sumR [2,3,4], productR [2,3,4])
  print (applyMany 3 rules, composeMany rules 3)
  print (map (composeMany rules) [3,10])
  print (map (composeForward rules) [3,10])
  unless (length cases == 1820 && all agrees cases) (fail "Fold check failed")
  putStrLn "Passed 1820 list/input pairs."
